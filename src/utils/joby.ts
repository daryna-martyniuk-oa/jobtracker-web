import type { Application } from '../api/schemas';
import { daysBetween, parseDateOnly } from './dates';

export type JobyInsight = {
  message: string;
  href?: string;
  linkLabel?: string;
};

const STALE_AFTER_DAYS = 14;
const DEADLINE_WINDOW_DAYS = 3;

// Правила (не AI): перша, що спрацювала, дає підказку
export function getJobyInsight(
  applications: readonly Application[],
  now: Date = new Date(),
): JobyInsight {
  if (applications.length === 0) {
    return { message: 'Привіт! Я Joby. Додай свій перший відгук, і я стежитиму за відповідями.' };
  }

  const waiting = applications.filter(
    (application) => application.status === 'Applied' || application.status === 'TestTask',
  );

  const urgent = waiting.find((application) => {
    const deadline = application.attributes.responseDeadline;
    if (deadline === null) {
      return false;
    }
    const days = daysBetween(now, parseDateOnly(deadline));
    return days >= 0 && days <= DEADLINE_WINDOW_DAYS;
  });

  if (urgent?.attributes.responseDeadline) {
    const days = daysBetween(now, parseDateOnly(urgent.attributes.responseDeadline));
    const when = days === 0 ? 'сьогодні' : `за ${days} дн.`;

    return {
      message: `Крайній термін відповіді від ${urgent.companyName ?? 'компанії'} ${when}. Варто нагадати про себе.`,
      href: `/applications/${urgent.id}`,
      linkLabel: 'Відкрити відгук',
    };
  }

  const stale = applications.filter(
    (application) =>
      application.status === 'Applied' &&
      daysBetween(parseDateOnly(application.appliedAt), now) > STALE_AFTER_DAYS,
  );

  if (stale.length > 0) {
    return {
      message: `${stale.length} відгуків без відповіді понад ${STALE_AFTER_DAYS} днів. Можливо, час написати їм ще раз?`,
      href: '/applications?status=Applied',
      linkLabel: 'Показати їх',
    };
  }

  const interviews = applications.filter((application) => application.status === 'Interview');

  if (interviews.length > 0) {
    return {
      message: `У тебе співбесід: ${interviews.length}. Повтори головне про кожну компанію.`,
      href: '/applications?status=Interview',
      linkLabel: 'Перейти до співбесід',
    };
  }

  return {
    message: 'Усе під контролем. Продовжуй відгукуватися, і я підкажу, коли щось зміниться.',
  };
}
