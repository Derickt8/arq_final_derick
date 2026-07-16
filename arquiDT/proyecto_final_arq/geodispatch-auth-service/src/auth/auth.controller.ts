import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Logger,
    Post,
} from '@nestjs/common';
import {ApiBody, ApiOperation, ApiResponse, ApiTags} from '@nestjs/swagger';
import {AuthService} from './auth.service';
import {Public} from './strategies/public-strategy';
import {SigninDto} from './dto/signin.dto';
import {TokenDto} from './dto/token.dto';
import {SignUpMobileDto} from "./dto/signUpMobile.dto";
import {LoginFirebaseMobileDto} from "./dto/loginFirebaseMobile.dto";

@Public()
@ApiTags('Authentication')
@Controller('api/v1/auth')
export class AuthController {
    private readonly logger = new Logger('AuthController');

    constructor(private readonly authService: AuthService) {
    }

    @Post('signing')
    @ApiOperation({summary: 'login auth'})
    @ApiBody({description: 'Login auth', type: SigninDto})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Login auth for applications',
        type: SigninDto,
    })
    @HttpCode(HttpStatus.OK)
    async signIn(@Body() body: SigninDto) {
        this.logger.log('Signing generate token');
        return this.authService.signIn(body);
    }

    @Post('validate-token')
    @ApiOperation({summary: 'validate token'})
    @ApiBody({description: 'Validate token', type: TokenDto})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Validate token for applications',
        type: TokenDto,
    })
    @HttpCode(HttpStatus.OK)
    async validateToken(@Body() body: TokenDto) {
        this.logger.log('Validate token');
        return await this.authService.validateToken(body);
    }

    @Post('mobile/firebase')
    @ApiOperation({summary: 'Sign up with firebase'})
    @ApiBody({description: 'Sign up with firebase', type: SignUpMobileDto})
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Sign up with firebase for application mobile',
        type: SignUpMobileDto,
    })
    @HttpCode(HttpStatus.OK)
    async authFirebase(@Body() dto: SignUpMobileDto) {
        return await this.authService.signUpMobile(dto);
    }

    @Post('mobile/firebase/login')
    @ApiOperation({ summary: 'Login mobile user with firebase' })
    @ApiBody({ description: 'Login mobile user with firebase', type: LoginFirebaseMobileDto })
    @ApiResponse({
        status: HttpStatus.OK,
        description: 'Login mobile user with firebase and return backend access token',
    })
    @HttpCode(HttpStatus.OK)
    async loginFirebaseMobile(@Body() dto: LoginFirebaseMobileDto) {
        return await this.authService.loginFirebaseMobile(dto);
    }
    @Post('test-firebase')
    async testFirebase(@Body() body: any) {
        return await this.authService.testFirebaseToken(body.token);
    }
}