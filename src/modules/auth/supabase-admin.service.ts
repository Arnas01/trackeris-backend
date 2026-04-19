import {
  Injectable,
  BadRequestException,
  BadGatewayException,
  ConflictException,
} from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class SupabaseAdminService {
  private get baseUrl() {
    return `${process.env.SUPABASE_URL}/auth/v1/admin/users`;
  }

  private get headers() {
    return {
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      'Content-Type': 'application/json',
    };
  }

  async createUser(
    email: string,
    password: string,
    name: string,
  ): Promise<{ supabaseId: string }> {
    try {
      const res = await axios.post(
        this.baseUrl,
        { email, password, email_confirm: true, user_metadata: { name } },
        { headers: this.headers },
      );
      return { supabaseId: res.data.id };
    } catch (err: any) {
      const msg: string = err?.response?.data?.message || err.message || '';
      if (msg.toLowerCase().includes('user already registered')) {
        throw new ConflictException('Email already in use');
      }
      if (!err?.response) {
        throw new BadGatewayException('Could not create user account. Try again.');
      }
      throw new BadRequestException(msg);
    }
  }

  async deleteUser(supabaseId: string): Promise<void> {
    try {
      await axios.delete(`${this.baseUrl}/${supabaseId}`, {
        headers: this.headers,
      });
    } catch (err: any) {
      const msg: string = err?.response?.data?.message || err.message || '';
      if (!err?.response) {
        throw new BadGatewayException('Could not delete user account. Try again.');
      }
      throw new BadRequestException(msg);
    }
  }
}
