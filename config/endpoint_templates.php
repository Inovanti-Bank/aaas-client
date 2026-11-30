<?php

return [
    'iaaas' => array_merge(
        require __DIR__.'/endpoint_templates/iaaas/extras.php',
    ),
    'ibaas' => array_merge(
        require __DIR__.'/endpoint_templates/ibaas/auth.php',
        require __DIR__.'/endpoint_templates/ibaas/transfers.php',
        require __DIR__.'/endpoint_templates/ibaas/pix_and_admin.php',
    ),
];

