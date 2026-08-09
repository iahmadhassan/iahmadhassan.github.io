import { remoteImageSchema, type RemoteImage } from '../lib/media';

const HOMEPAGE_MEDIA_HOST = 'xweuy90tpt.ufs.sh';
const HOMEPAGE_MEDIA_PATH_PREFIX = '/f/';
const PORTRAIT_URL = 'https://xweuy90tpt.ufs.sh/f/rmABj2bAaeTWnAi0kQroMWy5HpSUwFBGrs73QN4uEcvLZDPq';
const EDITORIAL_TEST_IMAGE_URL =
  'https://xweuy90tpt.ufs.sh/f/rmABj2bAaeTWi115Rm0AYixO3jXrSfplZo8Dh7uBzM2qUNT0';

interface FocusArea {
  label: string;
  description: string;
  image: RemoteImage;
}

interface HomepageConfig {
  portrait: RemoteImage;
  focusAreas: readonly [FocusArea, FocusArea, FocusArea, FocusArea];
}

function homepageImage(image: RemoteImage): RemoteImage {
  const parsedImage = remoteImageSchema.parse(image);
  const url = new URL(parsedImage.src);

  if (
    url.protocol !== 'https:' ||
    url.hostname !== HOMEPAGE_MEDIA_HOST ||
    !url.pathname.startsWith(HOMEPAGE_MEDIA_PATH_PREFIX)
  ) {
    throw new Error(
      `Homepage media must use https://${HOMEPAGE_MEDIA_HOST}${HOMEPAGE_MEDIA_PATH_PREFIX}`,
    );
  }

  return parsedImage;
}

export const homepageConfig = {
  portrait: homepageImage({
    src: PORTRAIT_URL,
    alt: 'Ahmad Hassan portrait',
    width: 800,
    height: 800,
  }),
  focusAreas: [
    {
      label: 'Agentic AI',
      description:
        'Designing reliable autonomous systems that reason, use tools, and operate across real workflows.',
      image: homepageImage({
        src: EDITORIAL_TEST_IMAGE_URL,
        alt: 'Abstract visual representing Agentic AI',
        width: 547,
        height: 365,
      }),
    },
    {
      label: 'Applied ML Systems',
      description:
        'Building machine-learning systems that connect models, evaluation, software, and real-world constraints.',
      image: homepageImage({
        src: EDITORIAL_TEST_IMAGE_URL,
        alt: 'Abstract visual representing Applied ML Systems',
        width: 547,
        height: 365,
      }),
    },
    {
      label: 'Research Engineering',
      description:
        'Exploring technical questions through experiments, reproducible systems, and evidence-driven engineering.',
      image: homepageImage({
        src: EDITORIAL_TEST_IMAGE_URL,
        alt: 'Abstract visual representing Research Engineering',
        width: 547,
        height: 365,
      }),
    },
    {
      label: 'Developer Tools',
      description:
        'Creating systems and interfaces that make complex technical workflows easier to understand and control.',
      image: homepageImage({
        src: EDITORIAL_TEST_IMAGE_URL,
        alt: 'Abstract visual representing Developer Tools',
        width: 547,
        height: 365,
      }),
    },
  ],
} as const satisfies HomepageConfig;
