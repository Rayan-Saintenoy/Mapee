import { Comment } from "src/modules/comments/entities/comment.entity";
import { Photo } from "src/modules/photos/entities/photo.entity";
import { User } from "src/modules/users/entities/user.entity";
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";

export interface Incidents {
  UP: boolean;
  MID: boolean;
  DOWN: boolean;
  ReportCount: number;
  EndReportCount: number;
  IDUsers: string[];
  EndIDUsers: string[];
}

@Entity("toilets")
export class Toilet {
  @PrimaryGeneratedColumn("uuid")
  ID: string;

  @Column({ type: "varchar" })
  title: string;

  @Column({
    type: "geography",
    spatialFeatureType: "Point",
    srid: 4326,
  })
  location: {
    type: "Point";
    coordinates: [number, number];
  };

  @Column({ type: "float" })
  moyenne: number;

  @Column({ type: "boolean" })
  isPublic: boolean;

  @Column({ type: "boolean" })
  isFree: boolean;

  @Column({ type: "boolean" })
  isHandicap: boolean;

  @Column({ type: "boolean" })
  isDry: boolean;

  @Column({ type: "boolean" })
  babyCabin: boolean;

  @Column({ type: "boolean" })
  washbasin: boolean;

  @Column({ type: "boolean" })
  automaticDoor: boolean;

  @Column({ type: "boolean" })
  isUsable: boolean;

  @Column({ type: "float" })
  price: number;

  @Column({ type: "uuid" })
  IDUser: string;

  @Column({ type: "simple-json" })
  incidents: Incidents;

  @OneToMany(() => Comment, (comment) => comment.toilet, { cascade: true })
  comments: Comment[];

  @OneToMany(() => Photo, (photo) => photo.toilet, { cascade: true })
  photos: Photo[];

  @ManyToOne(() => User, (user) => user.toilets, { onDelete: "CASCADE" })
  @JoinColumn({ name: "IDUser" })
  user: User;
}
