import MinistryPageLayout from '@/components/ministry/MinistryPageLayout';
import { ageMinistryConfig } from '@/components/ministry/ageMinistryConfig';
const config = ageMinistryConfig('generacion-de-fe', 'Generación de Fe', '11–13 años', true);
export default function GeneracionDeFe() { return <MinistryPageLayout config={config} />; }