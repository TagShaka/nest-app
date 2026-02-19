import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPhoneToUsers1739999999999 implements MigrationInterface {
  name = 'AddPhoneToUsers1739999999999';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "phone" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
  }
}
