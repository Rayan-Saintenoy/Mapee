import { Toilet } from "src/modules/toilets/entities/toilet.entity";
import { User } from "src/modules/users/entities/user.entity";
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity("comments")
export class Comment {
  @PrimaryGeneratedColumn("uuid")
  ID: string;

  @Column({ type: "varchar" })
  content: string;

  @Column({ type: "integer" })
  note: number;

  @Column({ type: "integer" })
  upvote: number;

  @Column({ type: "integer" })
  downvote: number;

  @Column({ type: "integer", default: 0 })
  reportCount: number;

  @Column({ type: "uuid" })
  IDToilet: string;

  @Column({ type: "uuid" })
  IDUser: string;

  @Column({ type: "jsonb", default: () => "'[]'" })
  voters: { user_id: string; type: "upvote" | "downvote" }[];

  @Column({ type: "jsonb", default: () => "'[]'" })
  reporters: { user_id: string }[];

  @ManyToOne(() => Toilet, (toilet) => toilet.comments, { onDelete: "CASCADE" })
  @JoinColumn({ name: "IDToilet" })
  toilet: Toilet;

  @ManyToOne(() => User, (user) => user.comments, { onDelete: "CASCADE" })
  @JoinColumn({ name: "IDUser" })
  user: User;
}
