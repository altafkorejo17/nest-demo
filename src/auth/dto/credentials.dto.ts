import { ApiProperty } from '@nestjs/swagger';

export class CredentialsDto {
  @ApiProperty({ example: 'ali@example.com' })
  email: string;

  @ApiProperty({ example: 'password123', minLength: 8 })
  password: string;
}
