import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReportCreator1796300000000 implements MigrationInterface {
  name = 'AddReportCreator1796300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "WATER_REPORT" ADD COLUMN "createdBy" uuid REFERENCES "SYSTEM_USER" ("id") ON DELETE SET NULL',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_WATER_REPORT_createdBy" ON "WATER_REPORT" ("createdBy", "createdAt")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_WATER_REPORT_createdBy"');
    await queryRunner.query('ALTER TABLE "WATER_REPORT" DROP COLUMN "createdBy"');
  }
}
