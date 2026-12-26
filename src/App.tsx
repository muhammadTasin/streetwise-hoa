import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';
import {StoreProvider} from './store/useStore';
import {ToastProvider} from './components/Toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Violations from './pages/Violations';
import ViolationDetail from './pages/ViolationDetail';
import Report from './pages/Report';
import Notices from './pages/Notices';
import Fines from './pages/Fines';
import Inspections from './pages/Inspections';
import Properties from './pages/Properties';
import Assistant from './pages/Assistant';
import Features from './pages/Features';
import Settings from './pages/Settings';
import {EmptyState} from './components/EmptyState';
export default function App(){return <BrowserRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}><ToastProvider><StoreProvider><Routes><Route element={<Layout/>}><Route index element={<Dashboard/>}/><Route path="violations" element={<Violations/>}/><Route path="violations/:id" element={<ViolationDetail/>}/><Route path="report" element={<Report/>}/><Route path="notices" element={<Notices/>}/><Route path="fines" element={<Fines/>}/><Route path="inspections" element={<Inspections/>}/><Route path="properties" element={<Properties/>}/><Route path="assistant" element={<Assistant/>}/><Route path="features" element={<Features/>}/><Route path="settings" element={<Settings/>}/><Route path="*" element={<EmptyState title="This page isn’t in your workspace" description="Return to the community overview to find what you need." action={<Link className="btn-primary" to="/">Back to overview</Link>}/>}/></Route></Routes></StoreProvider></ToastProvider></BrowserRouter>}
