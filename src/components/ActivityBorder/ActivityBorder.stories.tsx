import { HStack, Stack } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';

import { Button } from '../Button';
import { Subtext, Text } from '../Typography';
import { ActivityBorder } from '.';

/**
 * An arc travelling around a border while something runs. One surface per
 * screen.
 */
const meta = {
  title: 'Components/Motion/ActivityBorder',
  component: ActivityBorder,
  args: { active: true },
} satisfies Meta<typeof ActivityBorder>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [run, setRun] = useState(0);
    const [active, setActive] = useState(true);
    useEffect(() => {
      setActive(true);
      const t = setTimeout(() => setActive(false), 5200);
      return () => clearTimeout(t);
    }, [run]);

    return (
      <Stack gap={4} align="flex-start">
        <Button size="sm" onClick={() => setRun((r) => r + 1)}>
          재생
        </Button>
        <ActivityBorder
          active={active}
          radius="xl"
          w="340px"
          px={4}
          py={3.5}
          bg="bg.surface"
        >
          <HStack gap={2}>
            <Text fontWeight="semibold" mb={0}>
              {active ? '슈퍼 에이전트 작업 중' : '작업 완료'}
            </Text>
          </HStack>
          <Subtext color="fg.subtle" mb={0}>
            {active ? '자료 12개 조사 · 3분 남음' : '보고서 1개 · 12쪽'}
          </Subtext>
        </ActivityBorder>
        <Subtext color="fg.muted" mb={0}>
          한 바퀴 motion.loop.sweep × 1.5 (2.7s) · linear. 끝나면 일반 테두리로
          돌아갑니다. 동작 줄이기나 @property 미지원 브라우저에서는 보조색 정지
          테두리입니다.
        </Subtext>
      </Stack>
    );
  },
};
