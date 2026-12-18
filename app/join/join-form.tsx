'use client';

import {useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {NumberInput} from '@astryxdesign/core/NumberInput';

type LeagueOption = {id: string; name: string; format: string};

// Saving is passed in, so the one-file preview can pretend while the real site saves to Firebase.
export type SaveEntry = (entry: {
  club: string;
  beNumber: string;
  venue: string;
  contact: string;
  email: string;
  phone: string;
  teams: Record<string, number>;
}) => Promise<void>;

export function JoinForm({leagues, save, isPreview}: {leagues: LeagueOption[]; save?: SaveEntry; isPreview?: boolean}) {
  const [club, setClub] = useState('');
  const [beNumber, setBeNumber] = useState('');
  const [venue, setVenue] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [teams, setTeams] = useState<Record<string, number>>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const totalTeams = Object.values(teams).reduce((a, b) => a + b, 0);
  const missing = {
    club: !club.trim(),
    beNumber: !beNumber.trim(),
    contact: !contact.trim(),
    email: !/^\S+@\S+\.\S+$/.test(email),
    teams: totalTeams === 0,
  };
  const isValid = !Object.values(missing).some(Boolean);
  const err = (bad: boolean, message: string) => (tried && bad ? {type: 'error' as const, message} : undefined);

  if (sent) {
    return (
      <VStack gap={6}>
        <Heading level={1}>Join next season</Heading>
        <Banner
          status="success"
          title={`Thanks, ${club} is on the list for 2027-28`}
          description={`You asked to enter ${totalTeams} ${totalTeams === 1 ? 'team' : 'teams'}. The league admin will check your Badminton England number and email ${email} with your divisions before the captains' meeting.${isPreview ? ' (Preview only: nothing was sent.)' : ''}`}
        />
      </VStack>
    );
  }

  return (
    <VStack gap={6}>
      <VStack gap={2}>
        <Heading level={1}>Join next season</Heading>
        <Text color="secondary">
          Entries for 2027-28 are open to new clubs. Every club and player must be registered with Badminton England. The league
          admin approves new clubs and places each team in a division.
        </Text>
      </VStack>

      <Grid columns={{minWidth: 320, max: 2}} gap={4}>
        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={2}>Your club</Heading>
            <FormLayout>
              <TextInput label="Club name" value={club} onChange={setClub} isRequired status={err(missing.club, 'Enter your club name')} />
              <TextInput
                label="Badminton England club number"
                description="Your club's affiliation number, so the admin can check you're registered."
                value={beNumber}
                onChange={setBeNumber}
                isRequired
                status={err(missing.beNumber, 'Enter your Badminton England club number')}
              />
              <TextInput label="Home venue" value={venue} onChange={setVenue} isOptional placeholder="e.g. Crook Log Leisure Centre" />
            </FormLayout>
          </VStack>
        </Card>

        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={2}>Main contact</Heading>
            <FormLayout>
              <TextInput label="Name" value={contact} onChange={setContact} isRequired status={err(missing.contact, 'Enter a contact name')} />
              <TextInput
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                isRequired
                status={err(missing.email, 'Enter a valid email address')}
              />
              <TextInput label="Phone" type="tel" value={phone} onChange={setPhone} isOptional />
            </FormLayout>
          </VStack>
        </Card>
      </Grid>

      <Card padding={5}>
        <VStack gap={4}>
          <VStack gap={1}>
            <Heading level={2}>Teams to enter</Heading>
            <Text type="supporting" color="secondary">
              How many teams in each league? 6s teams need 3 pairs, 4s teams need 2 pairs.
            </Text>
          </VStack>
          <Grid columns={{minWidth: 200, max: 4}} gap={4}>
            {leagues.map((l) => (
              <NumberInput
                key={l.id}
                label={l.name}
                value={teams[l.id] ?? 0}
                min={0}
                max={4}
                onChange={(v) => setTeams((t) => ({...t, [l.id]: v}))}
              />
            ))}
          </Grid>
          {tried && missing.teams && <Text color="secondary">Enter at least one team.</Text>}
        </VStack>
      </Card>

      {error && <Banner status="error" title="Your entry wasn't sent" description={error} />}

      <HStack gap={2} hAlign="end">
        <Button
          label="Send entry"
          variant="primary"
          isLoading={isSaving}
          onClick={async () => {
            setTried(true);
            if (!isValid) return;
            setSaving(true);
            setError('');
            try {
              const picked = Object.fromEntries(Object.entries(teams).filter(([, n]) => n > 0));
              await save?.({club: club.trim(), beNumber: beNumber.trim(), venue: venue.trim(), contact: contact.trim(), email: email.trim(), phone: phone.trim(), teams: picked});
              setSent(true);
            } catch {
              setError('Something went wrong. Please check your connection and try again.');
            } finally {
              setSaving(false);
            }
          }}
        />
      </HStack>
    </VStack>
  );
}
