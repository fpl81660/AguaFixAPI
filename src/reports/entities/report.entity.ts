import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('WATER_REPORT')
export class Report {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  address: string;

  @Column('text')
  description: string;

  @Column()
  severity: string;

  @Column()
  reporterPhone: string;

  @Column({ type: 'varchar', nullable: true })
  photoUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  repairPhotoUrl: string | null;

  @Column({ default: false })
  isResolved: boolean;

  @Column({ type: 'uuid', nullable: true, select: false })
  createdBy?: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
