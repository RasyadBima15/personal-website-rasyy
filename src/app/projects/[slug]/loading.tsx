import { ScrollToTop } from '@/components/loading-scroll';
import { PipelineLoader } from '@/components/pipeline-loader';

export default function Loading() {
  return (
    <>
      <PipelineLoader />
      <ScrollToTop />
    </>
  );
}
