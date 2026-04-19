import { IsNumber, IsOptional, IsMongoId, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckInDto {
  @ApiProperty()
  @IsNumber()
  lat: number;

  @ApiProperty()
  @IsNumber()
  lng: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  accuracyMeters: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsMongoId()
  objectId?: string;
}
