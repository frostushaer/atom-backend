import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TaxonomyDocument = Taxonomy & Document;

@Schema({ collection: 'taxonomy', timestamps: true })
export class Taxonomy {
  @Prop({ 
    type: String, 
    enum: ['tag', 'category', 'topic'],
    required: true 
  })
  type: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'Taxonomy' })
  parent?: Types.ObjectId;

  @Prop()
  seoTitle?: string;

  @Prop()
  metaDescription?: string;

  @Prop()
  content?: string;

  @Prop({ default: 0 })
  count: number;
}

export const TaxonomySchema = SchemaFactory.createForClass(Taxonomy);

// Compound indexes
TaxonomySchema.index({ type: 1, name: 1 });
TaxonomySchema.index({ type: 1, count: -1 });