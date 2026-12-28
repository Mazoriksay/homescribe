import { SUMMARY_INSTRUCTIONS_MAX_LENGTH } from '@homescribe/shared';
import { Button, Input } from 'antd';
import { useId, useState } from 'react';
import { useGetSummarySettingsQuery, useSaveSummarySettingsMutation } from '../../api/api';
import type { MessageKey } from '../../i18n/en';
import { useT } from '../../i18n/useT';
import styles from './Settings.module.css';

const GENERAL_PRESETS: { label: MessageKey; text: MessageKey }[] = [
  { label: 'settings.preset.meeting', text: 'settings.preset.meetingText' },
  { label: 'settings.preset.lecture', text: 'settings.preset.lectureText' },
  { label: 'settings.preset.interview', text: 'settings.preset.interviewText' },
  { label: 'settings.preset.brief', text: 'settings.preset.briefText' },
];

const YOUTUBE_PRESETS: { label: MessageKey; text: MessageKey }[] = [
  { label: 'settings.preset.ytReview', text: 'settings.preset.ytReviewText' },
  { label: 'settings.preset.ytTutorial', text: 'settings.preset.ytTutorialText' },
  { label: 'settings.preset.ytPodcast', text: 'settings.preset.ytPodcastText' },
  { label: 'settings.preset.ytNews', text: 'settings.preset.ytNewsText' },
  { label: 'settings.preset.ytChapters', text: 'settings.preset.ytChaptersText' },
  { label: 'settings.preset.ytNoFluff', text: 'settings.preset.ytNoFluffText' },
  { label: 'settings.preset.ytShorts', text: 'settings.preset.ytShortsText' },
];

/** The user's own additions to the summary prompt (SPEC.md §8). */
export function SummaryInstructions() {
  const t = useT();
  const id = useId();
  const { data } = useGetSummarySettingsQuery();
  const [save, { isLoading, isSuccess, reset }] = useSaveSummarySettingsMutation();
  // null until edited: the saved text shows as it is.
  const [draft, setDraft] = useState<string | null>(null);

  if (!data) return null;
  const text = draft ?? data.instructions;
  const changed = text.trim() !== data.instructions;
  return (
    <div className={styles.sub}>
      <h3 className={styles.subheading}>
        <label htmlFor={`${id}-text`}>{t('settings.summaryInstructions')}</label>
      </h3>
      <div className={styles.presetGroups} role="group" aria-label={t('settings.presets')}>
        {[
          {
            groupLabel: t('settings.presetGroup.general'),
            items: GENERAL_PRESETS,
            clear: true,
          },
          {
            groupLabel: t('settings.presetGroup.youtube'),
            items: YOUTUBE_PRESETS,
            clear: false,
          },
        ].map((group) => (
          <div key={group.groupLabel} className={styles.presetGroup}>
            <span className={styles.presetGroupLabel}>{group.groupLabel}</span>
            <div className={styles.presetRow} role="group" aria-label={group.groupLabel}>
              {group.items.map((preset) => (
                <button
                  key={preset.text}
                  type="button"
                  className="btn-quiet"
                  onClick={() => {
                    setDraft(t(preset.text));
                    reset();
                  }}
                >
                  {t(preset.label)}
                </button>
              ))}
              {group.clear && (
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => {
                    setDraft('');
                    reset();
                  }}
                >
                  {t('settings.preset.clear')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <Input.TextArea
        id={`${id}-text`}
        value={text}
        onChange={(event) => {
          setDraft(event.target.value);
          reset();
        }}
        autoSize={{ minRows: 3, maxRows: 10 }}
        maxLength={SUMMARY_INSTRUCTIONS_MAX_LENGTH}
        placeholder={t('settings.summaryInstructionsExample')}
      />
      {changed && (
        <div className={styles.actions}>
          <Button
            type="primary"
            loading={isLoading}
            onClick={() => void save({ instructions: text.trim() }).then(() => setDraft(null))}
          >
            {t('settings.save')}
          </Button>
          <button type="button" className="btn-quiet" onClick={() => setDraft(null)}>
            {t('settings.cancel')}
          </button>
        </div>
      )}
      {isSuccess && !changed && (
        <p className={styles.ok} role="status">
          {t('settings.summaryInstructionsSaved')}
        </p>
      )}
    </div>
  );
}
