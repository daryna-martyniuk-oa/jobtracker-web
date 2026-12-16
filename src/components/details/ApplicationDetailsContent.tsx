import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import { toApiError } from '../../api/client';
import type { Application } from '../../api/schemas';
import { ConfirmDialog } from '../ConfirmDialog';
import { DocumentsPanel } from '../DocumentsPanel';
import { StatusChangeForm } from '../StatusChangeForm';
import { Tabs } from '../Tabs';
import { useDeleteApplication } from '../../hooks/mutations';
import { useUiStore } from '../../state/useUiStore';
import { ApplicationHeader } from './ApplicationHeader';
import { ApplicationMetaGrid } from './ApplicationMetaGrid';
import { ApplicationOverview } from './ApplicationOverview';
import { StatusHistoryTimeline } from './StatusHistoryTimeline';

export function ApplicationDetailsContent({ application }: { application: Application }) {
  const navigate = useNavigate();
  const deleteApplication = useDeleteApplication();
  const pushToast = useUiStore((state) => state.pushToast);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDelete = useCallback(async () => {
    setConfirmOpen(false);
    try {
      await deleteApplication.mutateAsync(application.id);
      pushToast('success', 'Відгук видалено');
      navigate('/applications');
    } catch (caught) {
      pushToast('error', toApiError(caught).message);
    }
  }, [application.id, deleteApplication, navigate, pushToast]);

  return (
    <>
      <ApplicationHeader application={application} onDelete={() => setConfirmOpen(true)} />
      <div className="detail-layout">
        <div className="application-detail__main panel">
          <ApplicationMetaGrid application={application} />
          <Tabs defaultValue="overview">
            <Tabs.List label="Розділи відгуку">
              <Tabs.Tab value="overview">Огляд</Tabs.Tab>
              <Tabs.Tab value="documents">Документи ({application.documents.length})</Tabs.Tab>
              <Tabs.Tab value="history">Історія</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="overview">
              <ApplicationOverview application={application} />
            </Tabs.Panel>
            <Tabs.Panel value="documents">
              <DocumentsPanel applicationId={application.id} documents={application.documents} />
            </Tabs.Panel>
            <Tabs.Panel value="history">
              <h2 className="panel__title">Історія статусів</h2>
              <StatusHistoryTimeline application={application} />
            </Tabs.Panel>
          </Tabs>
        </div>
        <aside className="panel status-panel" aria-labelledby="status-title">
          <h2 id="status-title">Змінити статус</h2>
          <StatusChangeForm key={application.status} application={application} />
        </aside>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Видалити відгук?"
        message="Відгук, його документи й історія статусів буде видалено без можливості відновлення."
        confirmLabel="Видалити"
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
