import { Fragment } from 'react';
import { Box, Flex, SystemStyleObject } from '@chakra-ui/react';

import { FileItemProps } from '@/components/FileItem/FileItem.types';
import {
  AlertCircleFilledIcon,
  CloseIcon,
  DownloadIcon,
  FileIcon,
  TrashIcon,
} from '@/components/Icon';
import {
  IconButton,
  iconButtonHitLimit,
  iconButtonHitVars,
} from '@/components/IconButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Subtext, Subtitle, Text } from '@/components/Typography';
import { useTranslate } from '@/hooks/useTranslate';
import { formatFileSize } from '@/utils/formatFileSize';
import { mergeCss } from '@/utils/mergeCss';

import { Spinner } from '../Spinner';
import { Tooltip } from '../Tooltip';

/**
 * FileItem's `css`: the row's IconButton touch cap first, then the caller's
 * styles, merged into one object so a caller's tighter `iconButtonHitLimit`
 * still wins. An array is flattened in order, because Chakra 3.30 does not
 * apply `css` arrays on a plain Flex (3.38 does; one object works on both).
 */
export const withRowHitCap = (
  cssProp: FileItemProps['css']
): SystemStyleObject => {
  const entries = (Array.isArray(cssProp) ? cssProp : [cssProp]).filter(
    (entry): entry is SystemStyleObject => !!entry && typeof entry === 'object'
  );
  return mergeCss(
    iconButtonHitLimit({ block: '0.5em' }),
    // The download/delete pair sits `gap={2}` apart, so each reaches half of
    // that same token toward the other. The em token resolves at the smaller
    // 2xs button, so it never overstates the real gap.
    { [iconButtonHitVars.gap]: 'var(--chakra-spacing-2)' },
    ...entries
  );
};

export const FileItem = ({
  fileName,
  error,
  onFileDownload,
  onFileDelete,
  progress,
  fileSize,
  isDeleting = false,
  isDownloading = false,
  css: cssProp,
  ...rest
}: FileItemProps) => {
  const translate = useTranslate();
  const errorColor = 'danger.fg';

  const isUploadingFile =
    !error && typeof progress === 'number' && progress >= 0 && progress < 100;
  const isFileUploadComplete = !progress || error || progress === 100;

  return (
    <Flex
      px={3}
      py={2}
      gap={2}
      justifyContent="space-between"
      alignItems="center"
      border="1px solid"
      borderColor="border.subtle"
      w="100%"
      position="relative"
      _before={{
        content: '""',
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: '3px',
        backgroundColor: error ? errorColor : 'transparent',
      }}
      // Rows in a FileList are about 35px apart, so IconButton's 44px touch
      // area would reach into the next row's buttons, and a tap just under a
      // file's delete icon could land on the next file's. Cap its height at
      // this row's padding (`py={2}` = 0.5em). The cap resolves at the
      // button, whose 2xs type is smaller than the row's, so it never reaches
      // past the padding. Merged first, so a caller's `css` (e.g. a tighter
      // `iconButtonHitLimit` for `py={0}`) still wins.
      css={withRowHitCap(cssProp)}
      {...rest}
    >
      <Flex w="60%" alignItems="center" gap={2}>
        <Box minW={5}>
          <FileIcon color={error ? errorColor : 'fg.muted'} />
        </Box>
        <Text truncate color={error ? errorColor : undefined}>
          {fileName}
        </Text>
      </Flex>
      <Flex align="center" gap={2} flex={1}>
        {error ? (
          <Flex w="100%" justify="flex-end" align="center" gap={2}>
            <Tooltip content={error} placement="top">
              <AlertCircleFilledIcon color={errorColor} />
            </Tooltip>
            {/* TODO: implement retry button */}
          </Flex>
        ) : (
          <Box w="100%">
            {isUploadingFile && (
              <Flex align="center" justify="flex-end" gap={2}>
                <Subtext>{progress}%</Subtext>
                <ProgressBar w="100%" minW={3} maxW={20} value={progress} />
                <Spinner size="xs" />
                <IconButton
                  aria-label={'remove uploading file button'}
                  onClick={onFileDelete}
                  size="2xs"
                  disabled={isDeleting}
                  variant="ghost"
                >
                  <CloseIcon color="fg.subtle" boxSize="md" />
                </IconButton>
              </Flex>
            )}
          </Box>
        )}
        {!isUploadingFile && isFileUploadComplete && (
          <Fragment>
            {fileSize && <Subtitle mr={4}>{formatFileSize(fileSize)}</Subtitle>}
            {onFileDownload && !error && (
              <>
                {isDownloading ? (
                  <Tooltip content={translate('downloading')} placement="top">
                    <Spinner size="xs" />
                  </Tooltip>
                ) : (
                  <Tooltip content={translate('download')} placement="top">
                    <IconButton
                      aria-label={translate('download') as string}
                      onClick={onFileDownload}
                      size="2xs"
                      variant="ghost"
                    >
                      <DownloadIcon color="fg.muted" />
                    </IconButton>
                  </Tooltip>
                )}
              </>
            )}
            {onFileDelete && (
              <>
                {isDeleting ? (
                  <Tooltip content={translate('deleting')} placement="top">
                    <Spinner size="xs" />
                  </Tooltip>
                ) : (
                  <Tooltip content={translate('delete')} placement="top">
                    <IconButton
                      aria-label={translate('delete') as string}
                      onClick={onFileDelete}
                      size="2xs"
                      variant="ghost"
                    >
                      <TrashIcon boxSize="sm" color="fg.muted" />
                    </IconButton>
                  </Tooltip>
                )}
              </>
            )}
          </Fragment>
        )}
      </Flex>
    </Flex>
  );
};

FileItem.displayName = 'FileItem';
