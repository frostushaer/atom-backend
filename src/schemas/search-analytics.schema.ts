import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SearchAnalyticsDocument = SearchAnalytics & Document;

@Schema({ collection: 'search_analytics', timestamps: true })
export class SearchAnalytics {
  @Prop({ required: true, index: true })
  query: string;

  @Prop([{
    postId: { type: Types.ObjectId, ref: 'Post' },
    slug: String,
    position: Number,
    clickThrough: Boolean,
    dwellTime: Number
  }])
  results: Array<{
    postId: Types.ObjectId;
    slug: string;
    position: number;
    clickThrough: boolean;
    dwellTime?: number;
  }>;

  @Prop({ default: Date.now, index: true })
  timestamp: Date;

  @Prop()
  resultCount: number;

  @Prop({ default: false })
  zeroResults: boolean;
}

export const SearchAnalyticsSchema = SchemaFactory.createForClass(SearchAnalytics);

// Compound index for analytics queries
SearchAnalyticsSchema.index({ query: 1, timestamp: 1 });