import React, { memo } from 'react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';

interface Props<TItem> {
  items: TItem[];
  rowHeight: number;
  height: number;
  renderRow: (item: TItem, index: number) => React.ReactNode;
}

function VirtualisedListInner<TItem>({ items, rowHeight, height, renderRow }: Props<TItem>) {
  const Row = memo(({ index, style }: ListChildComponentProps) => (
    <div style={style}>{renderRow(items[index], index)}</div>
  ));
  Row.displayName = 'VirtualRow';

  return (
    <FixedSizeList
      height={height}
      itemCount={items.length}
      itemSize={rowHeight}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
}

export const VirtualisedList = VirtualisedListInner;
