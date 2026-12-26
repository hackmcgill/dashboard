import { Box } from '@rebass/grid';
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Nfc } from '../../api';
import { INfcLink } from '../../config';
import { ConfirmModal, StyledModalSmall } from '../../shared/Elements';
import { Input } from '../../shared/Form';
import { EmailForm } from '../../shared/Form/EmailForm';
import ValidationErrorGenerator from '../../shared/Form/validationErrorGenerator';
import { getNfcUrl } from '../../util';
import { getEmailLabel, NfcLinksTable } from './NfcLinksTable';

const showError = (e: any) => {
  if (e && e.data) {
    ValidationErrorGenerator(e.data);
  } else {
    toast.error('Something went wrong. Please try again.');
  }
};

export const NfcLinks: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [nfcLinks, setNfcLinks] = useState<INfcLink[]>([]);
  const [page, setPage] = useState<number>(0);
  // The tags that the assign and unassign modals are open for, if any
  const [toAssign, setToAssign] = useState<INfcLink | null>(null);
  const [toUnassign, setToUnassign] = useState<INfcLink | null>(null);

  // Kept in the URL so that other pages can link to a specific tag
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const loadNfcLinks = async () => {
    setIsLoading(true);
    try {
      setNfcLinks((await Nfc.getAll()).data.data);
    } catch (e: any) {
      showError(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNfcLinks();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPage(0);
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };

  const handleAssign = async (email: string) => {
    if (!toAssign) {
      return;
    }
    try {
      await Nfc.assignByEmail(toAssign.id, email);
      toast.success(`NFC tag assigned to ${email}.`);
      setToAssign(null);
    } catch (e: any) {
      showError(e);
    }
    // Reload even on failure, as the tag may have been changed by someone else
    await loadNfcLinks();
  };

  const handleUnassign = async () => {
    if (!toUnassign) {
      return;
    }
    const { id } = toUnassign;
    setToUnassign(null);
    try {
      await Nfc.unassign(id);
      toast.success('NFC tag unassigned.');
    } catch (e: any) {
      showError(e);
    }
    await loadNfcLinks();
  };

  const query = search.trim().toLowerCase();
  const results = nfcLinks.filter(
    (nfcLink) =>
      getNfcUrl(nfcLink.id).toLowerCase().includes(query) ||
      getEmailLabel(nfcLink).toLowerCase().includes(query)
  );

  return (
    <>
      <Box mb={'10px'}>
        <Input
          onChange={handleSearch}
          placeholder={'Search by NFC URL or email...'}
          aria-label={'Search by NFC URL or email'}
          value={search}
        />
      </Box>
      <NfcLinksTable
        nfcLinks={results}
        isLoading={isLoading}
        page={page}
        onPageChange={setPage}
        onAssign={setToAssign}
        onUnassign={setToUnassign}
      />
      <StyledModalSmall
        appElement={document.getElementById('root') || undefined}
        isOpen={Boolean(toAssign)}
        onRequestClose={() => setToAssign(null)}
        shouldCloseOnEsc={true}
        shouldCloseOnOverlayClick={true}
      >
        <Box mb={'20px'}>Assign {toAssign && getNfcUrl(toAssign.id)} to:</Box>
        <EmailForm onSubmit={handleAssign} submitLabel="Assign" />
      </StyledModalSmall>
      <ConfirmModal
        isOpen={Boolean(toUnassign)}
        onCanceled={() => setToUnassign(null)}
        onConfirmed={handleUnassign}
      >
        <Box mb={'10px'} alignSelf={'center'}>
          Are you sure you want to unassign{' '}
          {toUnassign && getNfcUrl(toUnassign.id)} from{' '}
          {toUnassign && getEmailLabel(toUnassign)}?
        </Box>
      </ConfirmModal>
    </>
  );
};

export default NfcLinks;
