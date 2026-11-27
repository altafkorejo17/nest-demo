import { ApiProperty } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty({ example: '64103f5b-696b-4384-aa9f-084026190c8c' })
  id: string;

  @ApiProperty({ example: 'ali@example.com' })
  email: string;
}
