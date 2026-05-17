import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { FacilityType } from '../common/enums';
import { DispatchOrder } from './dispatch-order.entity';

@Entity({ name: 'facilities' })
export class Facility {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 20, unique: true })
  code: string;

  @Column({ type: 'nvarchar', length: 20, enum: FacilityType })
  type: FacilityType;

  @OneToMany(() => DispatchOrder, (order) => order.facility)
  dispatchOrders: DispatchOrder[];
}
