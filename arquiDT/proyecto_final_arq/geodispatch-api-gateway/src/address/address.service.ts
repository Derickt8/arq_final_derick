import {BadRequestException, Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository, FindOptionsWhere} from 'typeorm';
import {I18nService} from 'nestjs-i18n';
import {PaginationDto} from '../../utils/pagination.dto';
import {AddressDto, AddressUpdateDto} from './dto/address.dto';
import {AddressSchema} from '../common/schemas/address.schema';
import {IAddress} from '../common/interfaces/address.interface';
import {AddressByMeDto, AddressByMeUpdateDto} from "./dto/address_by_me.dto";

@Injectable()
export class AddressService {
    constructor(
        @InjectRepository(AddressSchema)
        private readonly modelAddress: Repository<AddressSchema>,
        private readonly i18n: I18nService,
    ) {
    }

    async create(addressDto: AddressDto): Promise<AddressSchema> {
        if (addressDto.isDefault) {
            await this.resetDefaultAddresses(addressDto.idUser);
        }

        const newAddress = this.modelAddress.create({
            ...addressDto,
            idUser: addressDto.idUser,
            status: 'A',
        });

        return this.modelAddress.save(newAddress);
    }

    async createByMe(
        idUser: string,
        addressDto: AddressByMeDto,
    ): Promise<AddressSchema> {
        if (addressDto.isDefault) {
            await this.resetDefaultAddresses(idUser);
        }
        const newAddress = this.modelAddress.create({
            ...addressDto,
            idUser,
            status: 'A',
        });
        return this.modelAddress.save(newAddress);
    }

    async updateByMe(
        idUser: string,
        id: string,
        addressDto: AddressByMeUpdateDto,
    ): Promise<AddressSchema> {
        const address = await this.modelAddress.findOne({
            where: {
                id,
                idUser,
                status: 'A',
            },
        });
        if (!address) {
            throw new NotFoundException('Address not found');
        }
        if (addressDto.isDefault === true) {
            await this.resetDefaultAddresses(idUser);
        }
        await this.modelAddress.update(
            {id, idUser},
            {
                ...addressDto,
                idUser,
                status: 'A',
            },
        );
        return this.modelAddress.findOneOrFail({
            where: {
                id,
                idUser,
            },
        });
    }

    async deleteByMe(
        idUser: string,
        id: string,
    ): Promise<{ success: boolean; message: string }> {
        const address = await this.modelAddress.findOne({
            where: {
                id,
                idUser,
                status: 'A',
            },
        });
        if (!address) {
            throw new NotFoundException('Address not found');
        }
        if (address.isDefault) {
            throw new BadRequestException(
                'Cannot delete default address',
            );
        }
        await this.modelAddress.update(
            {
                id,
                idUser,
            },
            {
                status: 'I',
            },
        );
        return {
            success: true,
            message: 'Address deleted successfully',
        };
    }

    async findAll(
        paginationDto: PaginationDto,
    ): Promise<{ data: IAddress[]; total: number; page: number; limit: number }> {
        const {page, limit, search, sortField, sortOrder, where} = paginationDto;
        const queryBuilder = this.modelAddress
            .createQueryBuilder('address')
        if (search) {
            const searchFields = [
                'address.address',
                'address.addressAs',
                'address.landmark',
                'address.locality',
            ];
            const orConditions = searchFields.map(
                (field) => `${field} ILIKE :search`,
            );
            queryBuilder.andWhere(`(${orConditions.join(' OR ')})`, {
                search: `%${search}%`,
            });
        }
        if (where) {
            const parsedWhere = (
                typeof where === 'string' ? JSON.parse(where) : where
            ) as Record<string, unknown>;
            for (const [key, value] of Object.entries(parsedWhere)) {
                if (Array.isArray(value)) {
                    queryBuilder.andWhere(`address."${key}" IN (:...${key})`, {
                        [key]: value,
                    });
                    continue;
                }
                queryBuilder.andWhere(`address."${key}" = :${key}`, {
                    [key]: value,
                });
            }
        }
        queryBuilder
            .orderBy(
                `address."${sortField || 'createdAt'}"`,
                (sortOrder || 'DESC').toUpperCase() as 'ASC' | 'DESC',
            )
            .skip((page - 1) * limit)
            .take(limit);
        const [data, total]: [AddressSchema[], number] =
            await queryBuilder.getManyAndCount();
        return {data, total, page, limit};
    }

    async findOne(id: string): Promise<AddressSchema> {
        const address = await this.modelAddress.findOne({
            where: {id} as FindOptionsWhere<AddressSchema>,
            relations: ['user'],
        });

        if (!address) {
            throw new NotFoundException(
                this.i18n.translate('translate.address_not_found'),
            );
        }

        return address;
    }

    async findByUser(
        idUser: string,
    ): Promise<{ data: IAddress[]; total: number }> {
        const queryBuilder = this.modelAddress
            .createQueryBuilder('address')
            .where('address."idUser" = :idUser', {idUser})
            .andWhere('address."status" = :status', {status: 'A'})
            .orderBy('address."isDefault"', 'DESC')
            .addOrderBy('address."createdAt"', 'DESC');
        const [data, total] = await queryBuilder.getManyAndCount();
        return {
            data: data as IAddress[],
            total,
        };
    }

    async update(
        id: string,
        updateAddressDto: AddressUpdateDto,
    ): Promise<AddressSchema> {
        const address = await this.findOne(id);

        if (updateAddressDto.isDefault) {
            await this.resetDefaultAddresses(address.idUser);
        }

        const updated = this.modelAddress.merge(address, {
            ...updateAddressDto,
        } as Partial<AddressSchema>);

        return this.modelAddress.save(updated);
    }

    async setDefault(id: string, idUser: string): Promise<AddressSchema> {
        const address = await this.modelAddress.findOne({
            where: {
                id,
                idUser,
                status: 'A',
            } as FindOptionsWhere<AddressSchema>,
        });

        if (!address) {
            throw new NotFoundException(
                this.i18n.translate('translate.address_not_found'),
            );
        }

        await this.resetDefaultAddresses(idUser);

        address.isDefault = true;
        return this.modelAddress.save(address);
    }

    async delete(id: string): Promise<AddressSchema> {
        const address = await this.findOne(id);

        address.status = 'I';
        address.isDefault = false;

        return this.modelAddress.save(address);
    }

    private async resetDefaultAddresses(idUser: string): Promise<void> {
        await this.modelAddress.update(
            {
                idUser,
                isDefault: true,
            } as FindOptionsWhere<AddressSchema>,
            {
                isDefault: false,
            } as Partial<AddressSchema>,
        );
    }

    async setDefaultByMe(
        idUser: string,
        id: string,
    ): Promise<AddressSchema> {
        const address = await this.modelAddress.findOne({
            where: {
                id,
                idUser,
                status: 'A',
            },
        });
        if (!address) {
            throw new NotFoundException(
                'Address not found',
            );
        }
        await this.resetDefaultAddresses(idUser);
        address.isDefault = true;
        return await this.modelAddress.save(address);
    }
}