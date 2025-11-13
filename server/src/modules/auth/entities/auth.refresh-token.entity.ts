import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "../../users/entities/user.entity";

@Entity("refresh-tokens")
export class AuthRefreshToken {
  @PrimaryGeneratedColumn("uuid")
  ID: string;

  @Column({ type: "varchar" })
  token: string;

  @Column({ type: "date" })
  ExpiresAt: Date;

  @ManyToOne(() => User, (user) => user.refreshTokens, { onDelete: "CASCADE" })
  user: User;
}
