import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum VendorType {
  HOTEL = 'Hotel',
  SIGHTSEEING = 'Sightseeing',
  TRANSFER = 'Transfer',
  PHOTOGRAPHER = 'Photographer',
  VISA = 'Visa',
  EVENT = 'Event',
  FLIGHT = 'Flight',
  INSURANCE = 'Insurance',
  MEAL = 'Meal',
  OTHERS = 'Others',
}

export enum VendorStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  BLACKLISTED = 'Blacklisted',
}

@Entity('vendors')
export class Vendor {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'vendor_id', type: 'varchar', length: 20, unique: true })
  vendorId: string;

  @Column({ name: 'vendor_name', type: 'varchar', length: 255 })
  vendorName: string;

  @Column({ name: 'contact_person', type: 'varchar', length: 255 })
  contactPerson: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({
    name: 'escalation_contact_name',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  escalationContactName: string;

  @Column({
    name: 'escalation_contact_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  escalationContactPhone: string;

  @Column({
    name: 'vendor_type',
    type: 'enum',
    enum: VendorType,
  })
  vendorType: VendorType;

  @Column({ name: 'locations_covered', type: 'text', nullable: true })
  locationsCovered: string;

  @Column({ name: 'service_locations', type: 'text', nullable: true })
  serviceLocations: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  website: string;

  @Column({ name: 'contract_start_date', type: 'date', nullable: true })
  contractStartDate: Date;

  @Column({ name: 'contract_end_date', type: 'date', nullable: true })
  contractEndDate: Date;

  @Column({ name: 'contract_expiry', type: 'date', nullable: true })
  contractExpiry: Date;

  @Column({ name: 'license_expiry', type: 'date', nullable: true })
  licenseExpiry: Date;

  @Column({ name: 'tax_document_expiry', type: 'date', nullable: true })
  taxDocumentExpiry: Date;

  @Column({
    type: 'enum',
    enum: VendorStatus,
    default: VendorStatus.ACTIVE,
  })
  status: VendorStatus;

  @Column({
    name: 'rate_sheet_file',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  rateSheetFile: string;

  @Column({
    name: 'contract_document',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  contractDocument: string;

  @Column({
    name: 'license_document',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  licenseDocument: string;

  @Column({
    name: 'tax_document',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  taxDocument: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.0 })
  rating: number;

  @Column({
    name: 'markup_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 5.0,
  })
  markupPercentage: number;

  @Column({
    name: 'ground_contact_name',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  groundContactName: string;

  @Column({
    name: 'ground_contact_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  groundContactPhone: string;

  @Column({ name: 'created_by', type: 'integer', nullable: true })
  createdBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column({ name: 'updated_by', type: 'integer', nullable: true })
  updatedBy: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updater: User;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
