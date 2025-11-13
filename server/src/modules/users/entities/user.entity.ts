import { Comment } from "src/modules/comments/entities/comment.entity";
import { Photo } from "src/modules/photos/entities/photo.entity";
import { Toilet } from "src/modules/toilets/entities/toilet.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { AuthRefreshToken } from "../../auth/entities/auth.refresh-token.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  ID: string;

  @Column({ type: "varchar" })
  username: string;

  @Column({ type: "varchar" })
  mail: string;

  @Column({ type: "varchar" })
  password: string;

  @OneToMany(() => AuthRefreshToken, (refreshToken) => refreshToken.user)
  refreshTokens: AuthRefreshToken[];

  @OneToMany(() => Comment, (comment) => comment.user, { cascade: true })
  comments: Comment[];

  @OneToMany(() => Toilet, (toilet) => toilet.user, { cascade: true })
  toilets: Toilet[];

  @OneToMany(() => Photo, (photo) => photo.user, { cascade: true })
  photos: Photo[];
}
