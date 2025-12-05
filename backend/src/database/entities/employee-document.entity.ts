import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Employee } from './employee.entity';

export enum DocumentType {
  PHOTO = 'photo',
  AADHAAR = 'aadhaar',
  PAN = 'pan',
  VOTER_CARD = 'voter_card',
  PASSPORT = 'passport',
  SIGNATURE = 'signature',
  CONTRACT = 'contract',
  OTHER = 'other',
}

export enum DocumentStatus {
  ACTIVE = 'active',
  SUPERSEDED = 'superseded',
  DELETED = 'deleted',
}

@Entity('employee_documents')
@Index(['employeeId'])
@Index(['docType'])
@Index(['status'])
@Index(['employeeId', 'docType'])
export class EmployeeDocument {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id', type: 'int' })
  employeeId: number;

  @Column({ name: 'company_id', type: 'int' })
  companyId: number;

  @Column({
    name: 'doc_type',
    type: 'varchar',
    length: 50,
  })
  docType: DocumentType;

  @Column({ name: 's3_key', type: 'varchar', length: 500 })
  s3Key: string;

  @Column({
    name: 'original_filename',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  originalFilename: string;

  @Column({
    name: 'content_type',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  contentType: string;

  @Column({ name: 'size_bytes', type: 'bigint', nullable: true })
  sizeBytes: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  etag: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: DocumentStatus.ACTIVE,
  })
  status: DocumentStatus;

  @Column({ name: 'uploaded_by', type: 'int', nullable: true })
  uploadedBy: number;

  @Column({
    name: 'uploaded_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  uploadedAt: Date;

  @ManyToOne(() => Employee, (employee) => employee.documents, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
