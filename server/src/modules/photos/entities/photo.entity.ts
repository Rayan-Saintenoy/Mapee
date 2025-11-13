import { Toilet } from "src/modules/toilets/entities/toilet.entity";
import { User } from "src/modules/users/entities/user.entity";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("photos")
export class Photo {
  @PrimaryGeneratedColumn("uuid")
  ID: string;

  @Column({ type: "varchar" })
  title: string;

  @Column({ type: "bytea" })
  data: Buffer;

  @Column({ type: "varchar" })
  mimeType: string;

  @Column({ type: "varchar" })
  fileName: string;

  @CreateDateColumn({ type: "timestamp" })
  createdAt: Date;

  @Column({ type: "uuid" })
  IDToilet: string;

  @Column({ type: "uuid" })
  IDUser: string;

  @ManyToOne(() => User, (user) => user.photos, { onDelete: "CASCADE" })
  @JoinColumn({ name: "IDUser" })
  user: User;

  @ManyToOne(() => Toilet, (toilet) => toilet.photos, { onDelete: "CASCADE" })
  @JoinColumn({ name: "IDToilet" })
  toilet: Toilet;
}
