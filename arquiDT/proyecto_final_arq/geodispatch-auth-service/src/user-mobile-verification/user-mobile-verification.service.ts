import {BadRequestException, ConflictException, Injectable, NotFoundException,} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {FindOptionsWhere, Repository} from 'typeorm';
import {I18nService} from 'nestjs-i18n';
import * as path from 'path';
import {PaginationDto} from '../../utils/pagination.dto';
import {UserMobileVerificationSchema} from '../common/schemas/usersMobilVerification.schema';
import {UsersSchema} from '../common/schemas/users.schema';
import {
    MobileVerificationDto,
    RejectMobileVerificationDto,
    UpdateMobileVerificationDto,
} from './dto/mobilVerification.dto';
import {GoogleDriveService} from "../google-drive/google-drive.service";
import {ConfigService} from "@nestjs/config";
import {IEnvironment} from "../common/interfaces/environment.interface";

@Injectable()
export class UserMobileVerificationService {
  private setupSettings: IEnvironment['settings'];

  constructor(
    @InjectRepository(UserMobileVerificationSchema)
    private userMobileVerificationSchemaRepository: Repository<UserMobileVerificationSchema>,
    @InjectRepository(UsersSchema)
    private userRepository: Repository<UsersSchema>,
    private readonly i18n: I18nService,
    private readonly googleDriveService: GoogleDriveService,
    private readonly configService: ConfigService,
  ) {
    const env = this.configService.get<IEnvironment>('environments');
    if (!env?.settings) {
      throw new Error('Settings configuration not found');
    }
    this.setupSettings = env.settings;
  }

  async request(
    idUser: string,
    dto: MobileVerificationDto,
    selfieDocument: any,
  ): Promise<UserMobileVerificationSchema> {
    const user = await this.userRepository.findOne({
      where: { id: idUser },
    });
    if (!user) {
      throw new NotFoundException(
        this.i18n.translate('translate.user_not_found'),
      );
    }
    if (!selfieDocument) {
      throw new BadRequestException(
        this.i18n.translate('translate.mobile_verification_file_required'),
      );
    }
    const existingRequest = await this.userRepository.findOne({
      where: {
        id: idUser,
        mobileVerificationStatus: this.setupSettings.statuses.statusUnderReview,
      },
    });
    if (existingRequest) {
      throw new ConflictException(
        this.i18n.translate(
          'translate.mobile_verification_already_under_review',
        ),
      );
    }
    const extension = path.extname(selfieDocument.originalname);
    const fileName = `${dto.identification}${extension}`;
    const driveFile = await this.googleDriveService.uploadFileFromBuffer(
      selfieDocument,
      `${this.setupSettings.googleDrive.pathDrive}`,
      fileName,
    );
    const newRequest = this.userMobileVerificationSchemaRepository.create({
      idUser,
      identification: dto.identification,
      selfieDocumentViewUrl: driveFile.webViewLink,
      selfieDocumentDownloadUrl: driveFile.webContentLink,
      selfieDocumentImageUrl: driveFile.imageUrl,
    });
    await this.userRepository.update(
      { id: idUser },
      {
        mobileVerificationStatus: this.setupSettings.statuses.statusUnderReview,
      },
    );
    return await this.userMobileVerificationSchemaRepository.save(newRequest);
  }

  async myStatus(idUser: string): Promise<any> {
    const verification = await this.userMobileVerificationSchemaRepository
      .createQueryBuilder('mobileVerification')
      .leftJoinAndSelect('mobileVerification.user', 'user')
      .leftJoinAndSelect('mobileVerification.reviewedByUser', 'reviewedByUser')
      .where('mobileVerification.idUser = :idUser', { idUser })
      .orderBy('mobileVerification.createdAt', 'DESC')
      .getOne();

    if (!verification) {
      return {
        status: this.setupSettings.statuses.statusNotSent,
      };
    }

    return verification;
  }

  async findAll(paginationDto: PaginationDto): Promise<{
    data: UserMobileVerificationSchema[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 10,
      search,
      sortField,
      sortOrder,
      where,
    } = paginationDto;

    let queryBuilder = this.userMobileVerificationSchemaRepository
      .createQueryBuilder('mobileVerification')
      .leftJoinAndSelect('mobileVerification.user', 'user')
      .leftJoinAndSelect('mobileVerification.reviewedByUser', 'reviewedByUser');

    if (search) {
      const searchFields = [
        'mobileVerification.identification',
        'mobileVerification.status',
        'user.identification',
        'user.mail',
        'user.username',
      ];

      const orConditions = searchFields.map(
        (field) => `${field} ILIKE :search`,
      );

      queryBuilder.andWhere(`(${orConditions.join(' OR ')})`, {
        search: `%${search}%`,
      });
    }

    if (where) {
      const parsedWhere = typeof where === 'string' ? JSON.parse(where) : where;

      Object.entries(parsedWhere).forEach(([key, value]) => {
        const paramKey = key.replace(/\./g, '_');

        if (key === 'idUser') {
          queryBuilder.andWhere('mobileVerification.idUser = :idUser', {
            idUser: value,
          });
        } else if (key === 'reviewedBy') {
          queryBuilder.andWhere('mobileVerification.reviewedBy = :reviewedBy', {
            reviewedBy: value,
          });
        } else if (key === 'status') {
          queryBuilder.andWhere('mobileVerification.status = :status', {
            status: value,
          });
        } else {
          const column = key.includes('.') ? key : `mobileVerification.${key}`;

          if (Array.isArray(value)) {
            queryBuilder.andWhere(`${column} IN (:...${paramKey})`, {
              [paramKey]: value,
            });
            return;
          }
          queryBuilder.andWhere(`${column} = :${paramKey}`, {
            [paramKey]: value,
          });
        }
      });
    }

    if (sortField && sortOrder) {
      const orderColumn = sortField.includes('.')
        ? sortField
        : `mobileVerification.${sortField}`;
      queryBuilder = queryBuilder.orderBy(
        orderColumn,
        sortOrder.toUpperCase() as 'ASC' | 'DESC',
      );
    } else {
      queryBuilder = queryBuilder.orderBy(
        'mobileVerification.createdAt',
        'DESC',
      );
    }

    queryBuilder = queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<UserMobileVerificationSchema> {
    const verification = await this.userMobileVerificationSchemaRepository
      .createQueryBuilder('mobileVerification')
      .leftJoinAndSelect('mobileVerification.user', 'user')
      .leftJoinAndSelect('mobileVerification.reviewedByUser', 'reviewedByUser')
      .where('mobileVerification.id = :id', { id })
      .getOne();

    if (!verification) {
      throw new NotFoundException(
        this.i18n.translate('translate.mobile_verification_not_found'),
      );
    }

    return verification;
  }

  async findOneByCriteria(
    param: FindOptionsWhere<UserMobileVerificationSchema>,
  ): Promise<UserMobileVerificationSchema> {
    const verification =
      await this.userMobileVerificationSchemaRepository.findOne({
        where: param,
        relations: ['user', 'reviewedByUser'],
      });

    if (!verification) {
      throw new NotFoundException(
        this.i18n.translate('translate.mobile_verification_not_found'),
      );
    }

    return verification;
  }

  async update(
    id: string,
    updateDto: UpdateMobileVerificationDto,
  ): Promise<UserMobileVerificationSchema> {
    const verification = await this.findOne(id);

    const updated = Object.assign(verification, updateDto);

    return await this.userMobileVerificationSchemaRepository.save(updated);
  }

  async approve(
    id: string,
    reviewedBy: string,
  ): Promise<UserMobileVerificationSchema> {
    const verification = await this.findOne(id);
    if (
      verification.user.mobileVerificationStatus ===
      this.setupSettings.statuses.statusApproved
    ) {
      throw new BadRequestException(
        this.i18n.translate('translate.mobile_verification_already_approved'),
      );
    }
    if (
      verification.user.mobileVerificationStatus ===
      this.setupSettings.statuses.statusReject
    ) {
      throw new BadRequestException(
        this.i18n.translate('translate.mobile_verification_already_rejected'),
      );
    }
    const reviewer = await this.userRepository.findOne({
      where: { id: reviewedBy },
    });
    if (!reviewer) {
      throw new NotFoundException(
        this.i18n.translate('translate.reviewer_not_found'),
      );
    }
    verification.status = this.setupSettings.statuses.statusApproved;
    verification.reviewedBy = reviewedBy;
    verification.reviewedAt = new Date();
    await this.userRepository.update(
      { id: verification.idUser },
      {
        isMobileVerified: true,
        mobileVerificationStatus: this.setupSettings.statuses.statusApproved,
        mobileVerifiedBy: reviewedBy,
        mobileVerifiedAt: new Date(),
      },
    );
    return await this.userMobileVerificationSchemaRepository.save(verification);
  }

  async reject(
    id: string,
    dto: RejectMobileVerificationDto,
  ): Promise<UserMobileVerificationSchema> {
    const verification = await this.findOne(id);
    if (
      verification.user.mobileVerificationStatus ===
      this.setupSettings.statuses.statusApproved
    ) {
      throw new BadRequestException(
        this.i18n.translate('translate.mobile_verification_already_approved'),
      );
    }
    if (
      verification.user.mobileVerificationStatus ===
      this.setupSettings.statuses.statusReject
    ) {
      throw new BadRequestException(
        this.i18n.translate('translate.mobile_verification_already_rejected'),
      );
    }
    const reviewer = await this.userRepository.findOne({
      where: { id: dto.reviewedBy },
    });
    if (!reviewer) {
      throw new NotFoundException(
        this.i18n.translate('translate.reviewer_not_found'),
      );
    }
    verification.status = this.setupSettings.statuses.statusReject;
    verification.reviewedBy = dto.reviewedBy;
    verification.reviewedAt = new Date();
    verification.rejectionReason = dto.rejectionReason;
    await this.userRepository.update(
      { id: verification.idUser },
      {
        mobileVerificationStatus: this.setupSettings.statuses.statusReject,
      },
    );
    return await this.userMobileVerificationSchemaRepository.save(verification);
  }
  async toggleStatus(id: string): Promise<UserMobileVerificationSchema> {
    const userMobile =
      await this.userMobileVerificationSchemaRepository.findOne({
        where: { id },
      });
    Repository;
    if (!userMobile) {
      throw new NotFoundException(`userMobile with ID ${id} not found`);
    }

    userMobile.status = userMobile.status === 'A' ? 'I' : 'A';

    return await this.userMobileVerificationSchemaRepository.save(userMobile);
  }
}