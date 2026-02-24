import {
  AllowNull,
  Column,
  DataType,
  Default,
  IsUUID,
  Model,
  PrimaryKey,
  Table,
  BeforeCreate,
  BeforeUpdate,
} from "sequelize-typescript";
import { DateTime } from "luxon";

@Table
export class Student extends Model {
  @IsUUID(4)
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  // Datos personales

  @AllowNull(false)
  @Column(DataType.STRING)
  declare name: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare lastname: string;

  @Column(DataType.STRING)
  declare rut?: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  declare email?: string;

  @AllowNull(true)
  @Column(DataType.STRING)
  declare phone?: string | null;

  @Column(DataType.DATE)
  declare birthdate?: Date | null | undefined;

  @Column(DataType.STRING)
  declare sex?: string;

  @Column(DataType.TEXT)
  declare address?: string;

  @Column(DataType.STRING)
  declare nationality?: string;

  @Column(DataType.STRING)
  declare source?: string;

  @Column(DataType.STRING)
  declare school?: string;

  @Column(DataType.STRING)
  declare course?: string;

  @Column(DataType.STRING)
  declare applicationPeriod?: string;

  // Contacto

  @Column(DataType.STRING)
  declare positiveFeedback?: string;

  @Column(DataType.TEXT)
  declare contact?: string;

  @Column(DataType.DATE)
  declare contactDate?: Date | null | undefined;

  @Column(DataType.STRING)
  declare communicationPreference?: string;

  @Column(DataType.STRING)
  declare call1?: string;

  @Column(DataType.STRING)
  declare call2?: string;

  @Column(DataType.STRING)
  declare call3?: string;

  @Column(DataType.STRING)
  declare comments1?: string;

  @Column(DataType.STRING)
  declare comments2?: string;

  @Column(DataType.STRING)
  declare comments3?: string;

  // Columnas para Google Drive

  @Column(DataType.TEXT)
  declare studentImage?: string;

  @Column(DataType.TEXT)
  declare birthCertificate?: string;

  @Column(DataType.TEXT)
  declare studyCertificate?: string;

  @Column(DataType.TEXT)
  declare linkDni?: string;

  //Columnas para los IDs de Google Drive

  @Column(DataType.TEXT)
  declare studentImageDriveId?: string | null;

  @Column(DataType.TEXT)
  declare birthCertificateDriveId?: string | null;

  @Column(DataType.TEXT)
  declare studyCertificateDriveId?: string | null;

  @Column(DataType.TEXT)
  declare linkDniDriveId?: string | null;

  @Default(DataType.NOW)
  @Column(DataType.DATE)
  declare createdAt?: Date | null | undefined;

  @BeforeCreate
  @BeforeUpdate
  static adjustDates(instance: Student) {
    const adjustDateToChileTimezone = (date: Date | undefined | null) => {
      if (!date) return date;
      return DateTime.fromJSDate(date).setZone("America/Santiago").toJSDate();
    };

    if (instance.birthdate) {
      instance.birthdate = adjustDateToChileTimezone(instance.birthdate);
    }

    if (instance.contactDate) {
      instance.contactDate = adjustDateToChileTimezone(instance.contactDate);
    }

    if (instance.createdAt) {
      instance.createdAt = adjustDateToChileTimezone(instance.createdAt);
    }
  }
}
