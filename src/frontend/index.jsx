// The Ripple issue panel. Person B owns everything in src/frontend.
// UI Kit rules (see AGENTS.md): import UI only from '@forge/react'.

import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Heading,
  SectionMessage,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';

import DocImpactCard from './components/DocImpactCard';
import IssueImpactCard from './components/IssueImpactCard';
import { mockImpactRecord } from './mock';

// true = design with fake data. MUST be false before merging to main.
const USE_MOCK = false;

// Updates one item's status inside a record (used for mock mode only).
const withStatus = (record, kind, id, status) => ({
  ...record,
  docImpacts: (record.docImpacts ?? []).map((d) =>
    kind === 'doc' && d.pageId === id ? { ...d, status } : d
  ),
  issueImpacts: (record.issueImpacts ?? []).map((i) =>
    kind === 'issue' && i.issueKey === id ? { ...i, status } : i
  ),
});

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const load = useCallback(async () => {
    if (!issueKey) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = USE_MOCK
        ? JSON.parse(JSON.stringify(mockImpactRecord))
        : await invoke('getImpact', { issueKey });
      setRecord(result);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [issueKey]);

  useEffect(() => {
    load();
  }, [load]);

  // Approve or dismiss one item. Approving a doc edits the real page.
  const setStatus = async (kind, id, status) => {
    setActionError(null);
    const applies = status === 'approved';

    if (USE_MOCK) {
      setRecord((current) =>
        withStatus(current, kind, id, applies ? 'applied' : status)
      );
      return;
    }
    setBusyId(id);
    try {
      let updated;
      if (!applies) {
        updated = await invoke('setImpactStatus', { issueKey, kind, id, status });
      } else if (kind === 'doc') {
        updated = await invoke('applyFix', { issueKey, pageId: id });
      } else {
        updated = await invoke('applyLink', { issueKey, dependentKey: id });
      }
      setRecord(updated);
    } catch (e) {
      setActionError(String(e));
    } finally {
      setBusyId(null);
    }
  };

  // DEV ONLY: create a sample record. Remove before the demo.
  // const seedSample = async () => {
  //   try {
  //     setRecord(await invoke('seedSampleImpact', { issueKey }));
  //   } catch (e) {
  //     setError(String(e));
  //   }
  // };

  if (!context) {
    return <Text>Ripple is starting...</Text>;
  }

  if (!issueKey) {
    return (
      <SectionMessage
        title="Ripple could not find the issue key"
        appearance="warning"
      >
        <Text>{JSON.stringify(context.extension ?? context)}</Text>
      </SectionMessage>
    );
  }

  if (loading) {
    return <Text>Checking what this change affects...</Text>;
  }

  if (error) {
    return (
      <SectionMessage title="Ripple hit a problem" appearance="error">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }

  const docs = record?.docImpacts;
  if (!record || !Array.isArray(docs)) {
    return (
      <Stack space="space.200">
        <Heading size="medium">Nothing affected yet</Heading>
        <Text>
          When this issue is resolved or changes scope, Ripple lists the docs
          and issues it touches here.
        </Text>
      </Stack>
    );
  }

  const issues = record.issueImpacts ?? [];
  const openDocs = docs.filter((d) => d.status === 'open').length;

  return (
    <Stack space="space.200">
      <Heading size="medium">This change affects</Heading>
      <Text>
        {openDocs} of {docs.length} pages waiting for your review
      </Text>
            {actionError && (
        <SectionMessage title="Could not apply that fix" appearance="error">
          <Text>{actionError}</Text>
        </SectionMessage>
      )}
      <Tabs id="ripple-tabs">
        <TabList>
          <Tab>Docs ({docs.length})</Tab>
          <Tab>Issues and teams ({issues.length})</Tab>
        </TabList>
        <TabPanel>
          <Stack space="space.300">
            {docs.length === 0 && <Text>No pages are affected.</Text>}
            {docs.map((impact) => (
              <DocImpactCard
                key={impact.pageId}
                impact={impact}
                busy={busyId === impact.pageId}
                onSetStatus={(status) =>
                  setStatus('doc', impact.pageId, status)
                }
              />
            ))}
          </Stack>
        </TabPanel>
        <TabPanel>
          <Stack space="space.300">
            {issues.length === 0 && <Text>No issues are affected.</Text>}
            {issues.map((impact) => (
              <IssueImpactCard
                key={impact.issueKey}
                impact={impact}
                sourceKey={record.sourceIssueKey}
                busy={busyId === impact.issueKey}
                onSetStatus={(status) =>
                  setStatus('issue', impact.issueKey, status)
                }
              />
            ))}
          </Stack>
        </TabPanel>
      </Tabs>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);