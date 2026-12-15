import './App.css';
import { useEffect, useRef, useState } from 'react';
import { goBack, useNavDepth, useNavValue } from './lib/navigation';
import { QuotationProvider, useQuotation } from './context/QuotationContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthGate } from './components/auth/AuthGate';
import { ZohoDealsPanel } from './components/ZohoDealsPanel';
import { Stepper } from './components/Stepper';
import { Step1Patient } from './components/steps/Step1Patient';
import { Step2Diagnosis } from './components/steps/Step2Diagnosis';
import { Step3Options } from './components/steps/Step3Options';
import { Step4Confirm } from './components/steps/Step4Confirm';
import { PlasticSurgeryModule } from './components/PlasticSurgeryModule';
import { TeamLeaderView } from './components/team/TeamLeaderView';
import { PlanningView } from './components/planning/PlanningView';
import { MyPatientsView } from './components/records/MyPatientsView';
import { PerformanceBoard } from './components/performance/PerformanceBoard';
import { JoinTeamPanel } from './components/performance/JoinTeamPanel';
import { MyTargetStrip } from './components/performance/MyTargetStrip';
import { ROLES } from './lib/api';
import type { WizardState } from './types/wizard';
import { wizardStateFromPlan, type DentalPlan, type OpenedPlan, type PlasticPlan } from './lib/editablePlan';

type ClinicModule = 'dental' | 'plastic' | 'patients' | 'performance';

/** Screens inside a module — cleared whenever the module changes. */
const MODULE_SCREEN_KEYS = ['dentalStep', 'plasticPage', 'patientId'];

function AppHeader({ onChangeModule }: { onChangeModule?: () => void }) {
  const { user, role, logout } = useAuth();
  const depth = useNavDepth();
  return (
    <header className="app-header">
      <img src="/assets/brand/duty-clinic-logo.png" alt="Duty Clinic" className="app-logo" />
      <div>
        <h1>DutyAI Treatment Plan Generator</h1>
        <p>Coordinator quotation &amp; treatment plan builder</p>
      </div>
      <div className="app-header-actions">
        {depth > 0 && (
          <button type="button" className="secondary back-button" onClick={goBack} title="Back to the previous screen">
            ← Back
          </button>
        )}
        {onChangeModule && (
          <button type="button" className="secondary change-module" onClick={onChangeModule}>
            Change module
          </button>
        )}
        {user && (
          <div className="app-user">
            <span className="app-user-email" title={user.email}>
              {user.name || user.email}
              {role && role !== ROLES.COORDINATOR ? ` · ${role.replace('_', ' ')}` : ''}
            </span>
            <button type="button" className="secondary" onClick={logout}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

function ModuleLanding({ onChoose }: { onChoose: (module: ClinicModule) => void }) {
  const { user, role } = useAuth();
  return (
    <>
      {user && role === ROLES.COORDINATOR && <MyTargetStrip viewerId={user.id} onOpen={() => onChoose('performance')} />}
      <section className="module-landing wizard-step">
        <span className="eyebrow">DUTY Clinic</span>
        <h2>Choose a treatment module</h2>
        <p className="step-intro">Start with the service your patient is requesting.</p>
        <label htmlFor="clinic-module">Treatment module</label>
        <select id="clinic-module" defaultValue="" onChange={(e) => e.target.value && onChoose(e.target.value as ClinicModule)}>
          <option value="" disabled>Select dental or plastic surgery</option>
          <option value="dental">Dental treatment</option>
          <option value="plastic">Plastic surgery</option>
        </select>
        <div className="module-choice-grid">
          <button type="button" className="secondary" onClick={() => onChoose('dental')}>Open dental module</button>
          <button type="button" onClick={() => onChoose('plastic')}>Open plastic surgery module</button>
        </div>
        <div className="module-choice-grid">
          <button type="button" className="secondary" onClick={() => onChoose('patients')}>My patients (follow-up records)</button>
          <button type="button" className="secondary" onClick={() => onChoose('performance')}>Team performance &amp; targets</button>
        </div>
      </section>

      <ZohoDealsPanel />
    </>
  );
}

function WizardShell({ onChangeModule }: { onChangeModule: () => void }) {
  const { state, dispatch } = useQuotation();
  // Keep the wizard step in the browser history (← Back / browser back move between steps).
  const [navStep, setNavStep] = useNavValue<WizardState['step']>('dentalStep', 0);
  // Start from the history's step, so a wizard that opens on a later step (a re-opened plan)
  // records that step instead of being sent back to step 1.
  const synced = useRef<WizardState['step']>(navStep);
  useEffect(() => {
    if (navStep !== synced.current) {
      synced.current = navStep; // history moved (Back): follow it
      dispatch({ type: 'SET_STEP', step: navStep });
    } else if (state.step !== synced.current) {
      synced.current = state.step; // the wizard moved (Next / its own Back): record it
      setNavStep(state.step);
    }
  }, [navStep, state.step, dispatch, setNavStep]);
  return (
    <div className="app-shell">
      <AppHeader onChangeModule={onChangeModule} />

      <Stepper />
      {state.rebuiltFromSummary && <p className="rule-note">Rebuilt from this patient's saved quote summary (it was saved before full plans were kept). Products, procedures, quantities, hotels and the quoted prices are filled in — please check markups, the exchange rate, transfers and anything else before generating.</p>}

      <main>
        {state.step === 0 && <Step1Patient />}
        {state.step === 1 && <Step2Diagnosis />}
        {state.step === 2 && <Step3Options />}
        {state.step === 3 && <Step4Confirm />}
      </main>
    </div>
  );
}

/** Coordinator view of the leaderboards (a leader gets the editable version on their own page). */
function TeamPerformancePage() {
  const { user } = useAuth();
  const [joinKey, setJoinKey] = useState(0);
  if (!user) return null;
  return (
    <section className="wizard-step">
      <span className="eyebrow">Competition</span>
      <h2>Team performance</h2>
      <p className="step-intro">Your progress against your targets, your teammates, and how your team ranks against the other teams.</p>
      <JoinTeamPanel onChange={() => setJoinKey((n) => n + 1)} />
      <PerformanceBoard key={joinKey} viewerId={user.id} />
    </section>
  );
}

/**
 * The coordinator experience: module landing -> dental wizard / plastic module.
 * Used directly for coordinators, and reachable by a team leader who opens
 * "coordinator tools" (`onExit` returns them to the team view).
 */
function CoordinatorApp({ onExit }: { onExit?: () => void }) {
  const [module, setModule] = useNavValue<ClinicModule | null>('module', null, MODULE_SCREEN_KEYS);
  // A saved quote re-opened from My Patients ("Open & update") — pre-fills the module it opens.
  const [opened, setOpened] = useState<OpenedPlan | null>(null);
  const leave = onExit ?? (() => setModule(null));

  if (module === 'dental') {
    return (
      <QuotationProvider initialState={opened?.plan.module === 'dental' ? wizardStateFromPlan(opened as OpenedPlan & { plan: DentalPlan }) : undefined}>
        <WizardShell onChangeModule={() => setModule(null)} />
      </QuotationProvider>
    );
  }

  if (module === 'performance') {
    return (
      <div className="app-shell">
        <AppHeader onChangeModule={() => setModule(null)} />
        <TeamPerformancePage />
      </div>
    );
  }

  if (module === 'patients') {
    return (
      <div className="app-shell">
        <AppHeader onChangeModule={() => setModule(null)} />
        <MyPatientsView
          onOpenPlan={(plan) => {
            setOpened(plan);
            setModule(plan.plan.module);
          }}
        />
      </div>
    );
  }

  if (module === 'plastic') {
    return (
      <QuotationProvider>
        <div className="app-shell">
          <AppHeader />
          <PlasticSurgeryModule
            onBack={() => setModule(null)}
            opened={opened?.plan.module === 'plastic' ? (opened as OpenedPlan & { plan: PlasticPlan }) : undefined}
          />
        </div>
      </QuotationProvider>
    );
  }

  return (
    <QuotationProvider>
      <div className="app-shell">
        <AppHeader onChangeModule={onExit ? leave : undefined} />
        <ModuleLanding
          onChoose={(next) => {
            setOpened(null); // a module chosen here always starts a new quotation
            setModule(next);
          }}
        />
      </div>
    </QuotationProvider>
  );
}

/**
 * Role-based routing foundation. Coordinators get the existing tool unchanged.
 * The two elevated roles land on their own (minimal) views; the backend still
 * enforces every role boundary regardless of what renders here.
 */
function AppContent() {
  const { role } = useAuth();
  const [leaderView, setLeaderView] = useNavValue<'team' | 'coordinator'>('leaderView', 'team', ['module', ...MODULE_SCREEN_KEYS]);

  if (role === ROLES.PLANNING_MANAGER) {
    return (
      <div className="app-shell">
        <AppHeader />
        <PlanningView />
      </div>
    );
  }

  if (role === ROLES.TEAM_LEADER) {
    if (leaderView === 'coordinator') {
      return <CoordinatorApp onExit={() => setLeaderView('team')} />;
    }
    return (
      <div className="app-shell">
        <AppHeader />
        <TeamLeaderView onOpenCoordinator={() => setLeaderView('coordinator')} />
      </div>
    );
  }

  // coordinator (default)
  return <CoordinatorApp />;
}

function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <AppContent />
      </AuthGate>
    </AuthProvider>
  );
}

export default App;
