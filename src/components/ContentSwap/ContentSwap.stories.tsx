import { Box, Stack } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';

import { Button } from '../Button';
import { Subtext, Text } from '../Typography';
import { ContentSwap } from '.';

/**
 * Hands over from a loading placeholder to its content. Owns no skeleton —
 * the stand-in below is a story-only placeholder, as the app's own
 * `Skeleton` would be.
 */
const meta = {
  title: 'Components/Motion/ContentSwap',
  component: ContentSwap,
  args: { loading: true, fallback: null },
} satisfies Meta<typeof ContentSwap>;

export default meta;

type Story = StoryObj<typeof meta>;

const Placeholder = () => (
  <Stack gap={3} p={2}>
    {['90%', '70%', '85%', '55%'].map((w) => (
      <Box key={w} h="14px" w={w} borderRadius="sm" bg="bg.muted" />
    ))}
  </Stack>
);

const ROWS = [
  '장학금 일정 정리',
  '3분기 매출 보고서 초안',
  '수업 계획서 피드백',
  '회의록 요약',
];

export const Default: Story = {
  render: () => {
    const [run, setRun] = useState(0);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
      setLoading(true);
      const t = setTimeout(() => setLoading(false), 1200);
      return () => clearTimeout(t);
    }, [run]);

    return (
      <Stack gap={4} align="flex-start">
        <Button size="sm" onClick={() => setRun((r) => r + 1)}>
          다시 불러오기
        </Button>
        <Box
          w="260px"
          minH="150px"
          p={2}
          borderWidth="1px"
          borderColor="border.subtle"
          borderRadius="lg"
        >
          <ContentSwap loading={loading} fallback={<Placeholder />}>
            <Stack gap={0}>
              {ROWS.map((r) => (
                <Text key={r} fontSize="sm" px={2} py={1.5} mb={0}>
                  {r}
                </Text>
              ))}
            </Stack>
          </ContentSwap>
        </Box>
        <Subtext color="fg.muted" mb={0}>
          자리표시 fast · standard 로 빠지고, 내용은 motion.base · emphasized 로
          들어옵니다. 블러 3px 는 목록 전체 하나에만 걸립니다.
        </Subtext>
      </Stack>
    );
  },
};

/** Already loaded on mount (a cached query): no motion at all. */
export const Cached: Story = {
  render: () => (
    <ContentSwap loading={false} fallback={<Placeholder />} w="260px">
      <Text fontSize="sm" mb={0}>
        캐시된 데이터는 움직임 없이 바로 그려집니다.
      </Text>
    </ContentSwap>
  ),
};
