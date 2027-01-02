import React from 'react'
import { createRoot } from 'react-dom/client'
import { ReviewStudio } from '@microwavedev/app-master/studio'
import '@microwavedev/app-master/studio.css'

const variant = new URLSearchParams(location.search).get('v') === 'B' ? 'B' : 'A'
const project = 'hysteria-f1-' + variant
createRoot(document.getElementById('root')).render(
  <ReviewStudio title={'AI Hysteria · Synthetic edition ' + variant} project={project}
    storageKey={project} revision={__REVISION__} allowApproval={import.meta.env.PROD}
    fileName={project + '.json'} src={'./?studio&v=' + variant} />
)
