import type { Item } from '@arc-raiders/shared';
import Modal from './Modal';
import ItemSelector from './ItemSelector';

interface ItemSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: Item[];
  onSelect: (item: Item) => void;
}

export default function ItemSelectorModal({
  isOpen,
  onClose,
  items,
  onSelect,
}: ItemSelectorModalProps) {
  const handleSelect = (item: Item) => {
    onSelect(item);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select Item" size="xl">
      <ItemSelector items={items} onSelect={handleSelect} />
    </Modal>
  );
}
