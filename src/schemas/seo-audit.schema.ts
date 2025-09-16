import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SeoAuditDocument = SeoAudit & Document;

@Schema({ collection: 'seo_audit', timestamps: true })
export class SeoAudit {
  @Prop({ type: Types.ObjectId, ref: 'Post', required: true })
  postId: Types.ObjectId;

  @Prop({ required: true })
  slug: string;

  @Prop({ default: Date.now })
  auditDate: Date;

  @Prop([{
    type: {
      type: String,
      enum: ['missing-metadata', 'slow-loading', 'poor-readability', 'broken-links'],
      required: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true
    },
    description: String,
    fix: String
  }])
  issues: Array<{
    type: string;
    severity: string;
    description: string;
    fix: string;
  }>;

  @Prop({ min: 0, max: 100 })
  score: number;

  @Prop({ default: false })
  fixed: boolean;
}

export const SeoAuditSchema = SchemaFactory.createForClass(SeoAudit);

// Indexes for SEO audit queries
SeoAuditSchema.index({ postId: 1, auditDate: -1 });
SeoAuditSchema.index({ slug: 1, auditDate: -1 });
SeoAuditSchema.index({ score: 1, fixed: 1 });