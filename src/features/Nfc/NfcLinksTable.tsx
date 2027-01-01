import { Flex } from '@rebass/grid';
import React from 'react';

import { INfcLink } from '../../config';
import { Button, ButtonVariant, StyledTable } from '../../shared/Elements';
import { getNfcUrl } from '../../util';

interface INfcLinksTableProps {
  nfcLinks: INfcLink[];
  isLoading: boolean;
  page: number;
  onPageChange: (page: number) => void;
  onAssign: (nfcLink: INfcLink) => void;
  onUnassign: (nfcLink: INfcLink) => void;
}

/**
 * The text shown in the account email column for a tag.
 */
export const getEmailLabel = ({ accountId, email }: INfcLink): string => {
  if (!accountId) {
    return 'Unassigned';
  }
  return email || 'Unknown account';
};

export const NfcLinksTable: React.FC<INfcLinksTableProps> = (props) => {
  const columns = [
    {
      Header: 'NFC URL',
      id: 'url',
      accessor: (nfcLink: INfcLink) => getNfcUrl(nfcLink.id),
      minWidth: 200,
      Cell: ({ value }: { value: string }) => (
        <>
          <p>
            {value}{' '}
            <a href={value} target="_blank" rel="noopener noreferrer" aria-label="Open NFC URL">
              <span aria-hidden="true">↗</span>
            </a>
          </p>
        </>
      ),
    },
    {
      Header: 'Account Email',
      id: 'email',
      accessor: getEmailLabel,
      minWidth: 130,
    },
    {
      Header: 'Actions',
      id: 'actions',
      sortable: false,
      minWidth: 130,
      Cell: ({ original }: { original: INfcLink }) => (
        <Flex justifyContent={'space-evenly'}>
          <Button
            type="button"
            variant={ButtonVariant.Secondary}
            isOutlined={true}
            disabled={Boolean(original.accountId)}
            onClick={() => props.onAssign(original)}
          >
            Assign
          </Button>
          <Button
            type="button"
            variant={ButtonVariant.Secondary}
            isOutlined={true}
            disabled={!original.accountId}
            onClick={() => props.onUnassign(original)}
          >
            Unassign
          </Button>
        </Flex>
      ),
    },
  ];

  return (
    <StyledTable
      data={props.nfcLinks}
      columns={columns}
      loading={props.isLoading}
      defaultPageSize={10}
      page={props.page}
      onPageChange={props.onPageChange}
      // The page jump input shows a stale number when the page prop is changed
      showPageJump={false}
    />
  );
};

export default NfcLinksTable;
