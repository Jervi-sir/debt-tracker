CREATE TYPE "public"."transaction_currency" AS ENUM('DZD', 'EUR', 'USD', 'USDT', 'OTHER');--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "currency" SET DEFAULT 'DZD'::"public"."transaction_currency";--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "currency" SET DATA TYPE "public"."transaction_currency" USING "currency"::"public"."transaction_currency";--> statement-breakpoint
DROP TYPE "public"."payment_method_type";