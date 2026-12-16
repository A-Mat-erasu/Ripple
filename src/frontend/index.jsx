// The Ripple issue panel. Person B owns everything in src/frontend.
//
// UI Kit rules (from AGENTS.md): import UI only from '@forge/react'. Do NOT use
// <div>, <span>, <table> etc. Use Stack, Inline, Text, DynamicTable, ...
//
// Data flow: the panel asks the backend (src/resolvers) for the impact record
// of the issue being viewed. The record shape is defined in docs/CONTRACT.md.

import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  EmptyState,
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

// Flip to true to design the screen with fake data, without needing the
// trigger or storage to produce anything. Set back to false before committing
// finished work.
const USE_MOCK = false;

const App = () => {
  const context = useProductContext();

  // Where the issue key lives inside the context is not fully documented. We
  // read the usual place and log the whole extension object once, so if the key
  // is missing you can see what Jira really sends (`forge logs` / browser console).
  const issueKey = context?.extension?.issue?.key;
  useEffect(() => {
    if (context) {
      console.log('ripple: panel context.extension =', context.extension);
    }
  }, [context]);

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!issueKey) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = USE_MOCK
        ? mockImpactRecord
        : await invoke('getImpact', { issueKey });
    //   setRecord(result);
    // } catch (e) {
    //   setError(String(e));
    // } finally {
      console.log('ripple: getImpact returned', result);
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

  // Approve / dismiss one item. The backend returns the updated record.
  const setStatus = async (kind, id, status) => {
    if (USE_MOCK) {
      return;
    }
    try {
      const updated = await invoke('setImpactStatus', {
        issueKey,
        kind,
        id,
        status,
      });
      setRecord(updated);
    } catch (e) {
      setError(String(e));
    }
  };

  // DEV ONLY: create a sample record without waiting for the trigger.
  const seedSample = async () => {
    try {
      setRecord(await invoke('seedSampleImpact', { issueKey }));
    } catch (e) {
      setError(String(e));
    }
  };

  // if (!context || loading) {
  //   return <Spinner label="Checking what this change affects" />;
  // }
    if (!context) {
    return <Text>Ripple is starting...</Text>;
  }

  // The panel could not find the issue key where we expected it. Show what Jira
  // really sent, so we can fix the lookup.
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

  if (!record || !Array.isArray(record.docImpacts)) {
    return (
      // <Stack space="space.200">
      //   <EmptyState
      //     header="Nothing affected yet"
      //     description="When this issue is resolved or changes scope, Ripple lists the docs and issues it touches here."
      //   />
      //   {/* Dev helper. Remove before the demo. */}
      //   <Button onClick={seedSample}>Create sample impact (dev only)</Button>
      // </Stack>
            <Stack space="space.200">
        <Heading as="h4">Nothing affected yet</Heading>
        <Text>
          When this issue is resolved or changes scope, Ripple lists the docs
          and issues it touches here.
        </Text>
        {/* Dev helper. Remove before the demo. */}
        <Button onClick={seedSample}>Create sample impact (dev only)</Button>
      </Stack>
    );
  }

  return (
    <Stack space="space.200">
      <Heading as="h4">This change affects</Heading>
      <Tabs id="ripple-tabs">
        <TabList>
          <Tab>Docs ({record.docImpacts.length})</Tab>
          <Tab>Issues and teams ({record.issueImpacts.length})</Tab>
        </TabList>
        <TabPanel>
          <Stack space="space.200">
            {record.docImpacts.map((impact) => (
              <DocImpactCard
                key={impact.pageId}
                impact={impact}
                onSetStatus={(status) =>
                  setStatus('doc', impact.pageId, status)
                }
              />
            ))}
          </Stack>
        </TabPanel>
        <TabPanel>
          <Stack space="space.200">
            {record.issueImpacts.map((impact) => (
              <IssueImpactCard
                key={impact.issueKey}
                impact={impact}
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
