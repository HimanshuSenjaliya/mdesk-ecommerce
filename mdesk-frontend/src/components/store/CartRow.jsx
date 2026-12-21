import { useCart } from '../../context/CartContext';
import { money } from '../../utils/format';
import ProductImage from '../common/ProductImage';
import Stepper from '../common/Stepper';

export default function CartRow({ item }) {
  const { setQty } = useCart();
  return (
    <tr>
      <td className="thumbcell"><ProductImage variant="thumb" image={item.image} color={item.color} /><span>{item.name}</span></td>
      <td>{money(item.price)}</td>
      <td><Stepper qty={item.qty} max={item.stock ?? 99} onChange={q => setQty(item.id, q)} /></td>
      <td>{money(item.price * item.qty)}</td>
    </tr>
  );
}
