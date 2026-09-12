import MinistryPageLayout from '@/components/ministry/MinistryPageLayout';
import { ageMinistryConfig } from '@/components/ministry/ageMinistryConfig';
const config = ageMinistryConfig('next-level', 'Next Level', '21–29 años');
export default function NextLevel() { return <MinistryPageLayout config={config} />; }