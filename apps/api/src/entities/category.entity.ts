import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('categories')
@Unique(['name'])
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 32 })
  name: string;

  @Column({ length: 16, default: '#94A3B8' })
  color: string;

  @Column({ name: 'sort_order', default: 100 })
  sortOrder: number;
}
