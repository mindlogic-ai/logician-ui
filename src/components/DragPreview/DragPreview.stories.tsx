import {
  Box,
  chakra,
  Flex,
  type HTMLChakraProps,
  HStack,
  Stack,
} from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';
import {
  KeyboardEvent,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';

import { focusRing } from '@/utils/focusRing';
import { touchHitArea } from '@/utils/touchHitArea';

import { GripVerticalIcon } from '../Icon';
import { Table, Tbody, Td, Th, Thead, Tr } from '../Table';
import { Subtext, Text } from '../Typography';
import { DragPreview } from './DragPreview';
import { dragPlaceholder } from './DragPreview.styles';

/**
 * The look of a drag: a lifted copy that follows the pointer, and the item it
 * came from marked as the slot it will land in.
 *
 * The library has no drag and drop. These stories fake one with pointer events
 * so the recipe can be seen without a drag library; in the app the copy goes
 * inside dnd-kit's `DragOverlay`.
 */
const meta = {
  title: 'Components/Motion/DragPreview',
  component: DragPreview,
} satisfies Meta<typeof DragPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

const ROW_H = 44;
const ITEMS = [
  '회의록 요약',
  '보고서 초안',
  '번역 도우미',
  '코드 리뷰',
  '이메일 작성',
];

const RowContent = ({
  label,
  index,
  gripProps,
}: {
  label: string;
  index: number;
  /**
   * Handlers for the grip, in the interactive story. When given, the grip is
   * a real button: focusable, labelled, and 44px under a coarse pointer.
   */
  gripProps?: HTMLChakraProps<'button'> & { 'data-grip'?: string };
}) => (
  <>
    {gripProps ? (
      <chakra.button
        type="button"
        display="flex"
        flexShrink={0}
        p={0}
        bg="transparent"
        border={0}
        borderRadius="sm"
        aria-label={`${label} 순서 바꾸기`}
        aria-keyshortcuts="ArrowUp ArrowDown"
        {...focusRing}
        css={touchHitArea}
        {...gripProps}
      >
        <GripVerticalIcon boxSize="sm" color="fg.subtle" />
      </chakra.button>
    ) : (
      <Box display="flex" flexShrink={0}>
        <GripVerticalIcon boxSize="sm" color="fg.subtle" />
      </Box>
    )}
    <Subtext as="span" mb={0} color="fg.subtle" minW={3}>
      {index + 1}
    </Subtext>
    <Text as="span" mb={0} flex={1} truncate>
      {label}
    </Text>
  </>
);

/** The old look: the dragged row itself, half transparent, moving flat. */
const FADED_IN_PLACE = {
  opacity: 0.4,
  bg: 'bg.subtle',
  translate: '0 18px',
} as const;

const rowLayout = {
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  px: 3,
  h: `${ROW_H}px`,
} as const;

/**
 * One frame from the middle of a drag: the third row has been picked up and
 * carried down past the fourth. Its slot (marked) has moved with it; the copy
 * is raised over the list.
 */
export const MidDrag: Story = {
  name: '드래그 중 (정지 화면)',
  render: () => (
    <Box position="relative" w="360px" data-testid="drag-mid">
      <Stack gap={0} borderWidth="1px" borderRadius="md" bg="bg.surface">
        {[ITEMS[0], ITEMS[1], ITEMS[3], ITEMS[2], ITEMS[4]].map((label, i) => (
          <Box
            key={label}
            {...rowLayout}
            borderBottomWidth={i < 4 ? '1px' : 0}
            css={label === ITEMS[2] ? dragPlaceholder : undefined}
          >
            <RowContent label={label} index={i} />
          </Box>
        ))}
      </Stack>
      <DragPreview
        {...rowLayout}
        position="absolute"
        left="6px"
        top={`${ROW_H * 3 - 14}px`}
        w="100%"
      >
        <RowContent label={ITEMS[2]} index={2} />
      </DragPreview>
    </Box>
  ),
};

/**
 * What the recipe replaces. On the left, the dragged row fades in place and
 * moves flat, so it reads as switched off rather than picked up. On the right,
 * the copy lifts and the slot stays behind, marked.
 */
export const FadedVsLifted: Story = {
  name: '흐려지기 vs 들어 올리기',
  render: () => (
    <HStack gap={12} align="flex-start" data-testid="drag-compare">
      {[
        { title: '이전: 제자리에서 흐려짐', lifted: false },
        { title: '이후: 들어 올린 사본 + 자리', lifted: true },
      ].map(({ title, lifted }) => (
        <Stack key={title} gap={3} w="320px">
          <Text fontWeight="semibold" mb={0}>
            {title}
          </Text>
          <Box position="relative">
            <Stack gap={0} borderWidth="1px" borderRadius="md" bg="bg.surface">
              {ITEMS.slice(0, 4).map((label, i) => (
                <Box
                  key={label}
                  {...rowLayout}
                  borderBottomWidth={i < 3 ? '1px' : 0}
                  {...(i === 1 &&
                    (lifted ? { css: dragPlaceholder } : FADED_IN_PLACE))}
                >
                  <RowContent label={label} index={i} />
                </Box>
              ))}
            </Stack>
            {lifted && (
              <DragPreview
                {...rowLayout}
                position="absolute"
                left="6px"
                top={`${ROW_H + 18}px`}
                w="100%"
              >
                <RowContent label={ITEMS[1]} index={1} />
              </DragPreview>
            )}
          </Box>
        </Stack>
      ))}
    </HStack>
  ),
};

/**
 * Drag a row by its grip. The copy grows on pick-up (120ms), the other rows
 * slide out of the way (300ms), and the slot moves with them. Turn on reduced
 * motion in the OS to see the copy stay raised without growing.
 *
 * Without a pointer: Tab to a grip and press ArrowUp / ArrowDown to move that
 * row one place. A cancelled gesture (the browser took the pointer away)
 * leaves the order as it was.
 */
export const TryIt: Story = {
  name: '직접 끌어 보기',
  render: () => {
    const [items, setItems] = useState(ITEMS);
    const [drag, setDrag] = useState<{ from: number; dy: number } | null>(null);
    const startY = useRef(0);

    const target = drag
      ? Math.min(
          items.length - 1,
          Math.max(0, drag.from + Math.round(drag.dy / ROW_H))
        )
      : -1;

    const shiftOf = (i: number) => {
      if (!drag) return 0;
      // The slot travels with the copy; the rows it passes make way.
      if (i === drag.from) return (target - drag.from) * ROW_H;
      if (drag.from < target && i > drag.from && i <= target) return -ROW_H;
      if (drag.from > target && i < drag.from && i >= target) return ROW_H;
      return 0;
    };

    const onDown = (i: number) => (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      startY.current = e.clientY;
      setDrag({ from: i, dy: 0 });
    };
    const onMove = (e: PointerEvent<HTMLElement>) => {
      if (drag) setDrag({ ...drag, dy: e.clientY - startY.current });
    };
    const move = (from: number, to: number) => {
      const next = [...items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      setItems(next);
    };
    const onUp = () => {
      if (!drag) return;
      move(drag.from, target);
      setDrag(null);
    };
    // Not a drop: the user never let go over the target.
    const onCancel = () => setDrag(null);
    const listRef = useRef<HTMLDivElement>(null);
    const [focusLabel, setFocusLabel] = useState<string | null>(null);
    // Reordering moves the focused button in the DOM, which can drop focus;
    // put it back on the row that moved.
    useEffect(() => {
      if (!focusLabel) return;
      listRef.current
        ?.querySelector<HTMLElement>(`[data-grip="${focusLabel}"]`)
        ?.focus();
      setFocusLabel(null);
    }, [focusLabel]);
    const onKey = (i: number) => (e: KeyboardEvent<HTMLElement>) => {
      const to =
        e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null;
      if (to === null || to < 0 || to >= items.length) return;
      e.preventDefault();
      move(i, to);
      // Keys move the row, and focus goes with it.
      setFocusLabel(items[i]);
    };

    return (
      <Box ref={listRef} position="relative" w="360px" userSelect="none">
        <Stack gap={0} borderWidth="1px" borderRadius="md" bg="bg.surface">
          {items.map((label, i) => (
            <Flex
              key={label}
              {...rowLayout}
              borderBottomWidth={i < items.length - 1 ? '1px' : 0}
              style={{ translate: `0 ${shiftOf(i)}px` }}
              // Slides only during the drag; the drop itself re-renders the
              // list in its new order and must not animate back.
              animationStyle="travel"
              transitionProperty={drag ? 'translate' : 'none'}
              css={drag?.from === i ? dragPlaceholder : undefined}
            >
              <RowContent
                label={label}
                index={i}
                gripProps={{
                  cursor: 'grab',
                  touchAction: 'none',
                  onPointerDown: onDown(i),
                  onPointerMove: onMove,
                  onPointerUp: onUp,
                  onPointerCancel: onCancel,
                  onKeyDown: onKey(i),
                  'data-grip': label,
                }}
              />
            </Flex>
          ))}
        </Stack>
        {drag && (
          <DragPreview
            {...rowLayout}
            position="absolute"
            left={0}
            top={0}
            w="100%"
            // Inline, as dnd-kit does: a style prop would mint a class per move.
            style={{ translate: `0 ${drag.from * ROW_H + drag.dy}px` }}
          >
            <RowContent label={items[drag.from]} index={drag.from} />
          </DragPreview>
        )}
      </Box>
    );
  },
};

/**
 * A table row cannot be the copy — the overlay wraps it in a `div` outside the
 * table.
 * The row left behind takes `dragPlaceholder`; the copy is a summary (grip and
 * name) in a `DragPreview` sized to the row.
 */
export const TableRow: Story = {
  name: '표의 행',
  render: () => (
    <Box position="relative" w="560px" data-testid="drag-table">
      <Table>
        <Thead>
          <Tr>
            <Th w={10} />
            <Th>이름</Th>
            <Th textAlign="right">보상</Th>
          </Tr>
        </Thead>
        <Tbody>
          {ITEMS.slice(0, 4).map((label, i) => (
            <Tr key={label} css={i === 2 ? dragPlaceholder : undefined}>
              <Td>
                <GripVerticalIcon boxSize="sm" color="fg.subtle" />
              </Td>
              <Td fontWeight="600">{label}</Td>
              <Td textAlign="right">{(i + 1) * 100}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
      <DragPreview
        {...rowLayout}
        h="48px"
        position="absolute"
        left="8px"
        top="108px"
        w="100%"
      >
        <GripVerticalIcon boxSize="sm" color="fg.subtle" />
        <Text as="span" mb={0} fontWeight="600">
          {ITEMS[2]}
        </Text>
      </DragPreview>
    </Box>
  ),
};
