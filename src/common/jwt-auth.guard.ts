import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as jwt from 'jsonwebtoken';
import { JwksClient } from 'jwks-rsa';
import { Worker } from '../modules/workers/schemas/worker.schema';

const jwks = new JwksClient({
  jwksUri:
    'https://wwovripvhqlswgvfxony.supabase.co/auth/v1/.well-known/jwks.json',
  cache: true,
  rateLimit: true,
});

function getSigningKey(header: jwt.JwtHeader): Promise<string> {
  return new Promise((resolve, reject) => {
    jwks.getSigningKey(header.kid, (err, key) => {
      if (err || !key) return reject(err ?? new Error('No signing key'));
      resolve(key.getPublicKey());
    });
  });
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @InjectModel(Worker.name) private readonly workerModel: Model<Worker>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7);
    let payload: any;

    try {
      const decoded = jwt.decode(token, { complete: true });
      if (!decoded || typeof decoded === 'string') {
        throw new Error('Malformed token');
      }
      const publicKey = await getSigningKey(decoded.header);
      payload = jwt.verify(token, publicKey, { algorithms: ['ES256'] });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const supabaseId: string = payload.sub;
    if (!supabaseId) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const worker = await this.workerModel
      .findOne({ supabaseId, isActive: true })
      .exec();

    if (!worker) {
      throw new UnauthorizedException('Worker not found or inactive');
    }

    request.user = {
      workerId: worker._id,
      supabaseId: worker.supabaseId,
      organisationId: worker.organisationId,
      role: worker.role,
      email: worker.email,
      name: worker.name,
    };

    return true;
  }
}
