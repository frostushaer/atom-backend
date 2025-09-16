import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RedirectDocument = Redirect & Document;

@Schema({ collection: 'redirects', timestamps: true })
export class Redirect {
  @Prop({ required: true, unique: true, index: true })
  from: string;

  @Prop({ required: true })
  to: string;

  @Prop({ 
    type: String, 
    enum: ['301', '302'], 
    default: '301' 
  })
  type: string;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const RedirectSchema = SchemaFactory.createForClass(Redirect);