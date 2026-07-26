CREATE TABLE IF NOT EXISTS audit_log_entries (
    instance_id TEXT NULL,
    id TEXT NOT NULL,
    payload json NULL,
    created_at TEXT NULL,
    ip_address character varying NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_oauth_providers (
    id TEXT NOT NULL,
    provider_type text NOT NULL,
    identifier text NOT NULL,
    name text NOT NULL,
    client_id text NOT NULL,
    client_secret text NOT NULL,
    acceptable_client_ids TEXT NOT NULL,
    scopes TEXT NOT NULL,
    pkce_enabled INTEGER NOT NULL,
    attribute_mapping TEXT NOT NULL,
    authorization_params TEXT NOT NULL,
    enabled INTEGER NOT NULL,
    email_optional INTEGER NOT NULL,
    issuer text NULL,
    discovery_url text NULL,
    skip_nonce_check INTEGER NOT NULL,
    cached_discovery TEXT NULL,
    discovery_cached_at TEXT NULL,
    authorization_url text NULL,
    token_url text NULL,
    userinfo_url text NULL,
    jwks_uri text NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS flow_state (
    id TEXT NOT NULL,
    user_id TEXT NULL,
    auth_code text NULL,
    code_challenge_method text NULL,
    code_challenge text NULL,
    provider_type text NOT NULL,
    provider_access_token text NULL,
    provider_refresh_token text NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    authentication_method text NOT NULL,
    auth_code_issued_at TEXT NULL,
    invite_token text NULL,
    referrer text NULL,
    oauth_client_state_id TEXT NULL,
    linking_target_id TEXT NULL,
    email_optional INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS identities (
    provider_id text NOT NULL,
    user_id TEXT NOT NULL,
    identity_data TEXT NOT NULL,
    provider text NOT NULL,
    last_sign_in_at TEXT NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    email text NULL,
    id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS instances (
    id TEXT NOT NULL,
    TEXT TEXT NULL,
    raw_base_config text NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS mfa_amr_claims (
    session_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    authentication_method text NOT NULL,
    id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mfa_challenges (
    id TEXT NOT NULL,
    factor_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    verified_at TEXT NULL,
    ip_address inet NOT NULL,
    otp_code text NULL,
    web_authn_session_data TEXT NULL
);

CREATE TABLE IF NOT EXISTS mfa_factors (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    friendly_name text NULL,
    factor_type text NOT NULL,
    status text NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    secret text NULL,
    phone text NULL,
    last_challenged_at TEXT NULL,
    web_authn_credential TEXT NULL,
    web_authn_aaguid TEXT NULL,
    last_webauthn_challenge_data TEXT NULL
);

CREATE TABLE IF NOT EXISTS oauth_authorizations (
    id TEXT NOT NULL,
    authorization_id text NOT NULL,
    client_id TEXT NOT NULL,
    user_id TEXT NULL,
    redirect_uri text NOT NULL,
    scope text NOT NULL,
    state text NULL,
    resource text NULL,
    code_challenge text NULL,
    code_challenge_method text NULL,
    response_type text NOT NULL,
    status text NOT NULL,
    authorization_code text NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    approved_at TEXT NULL,
    nonce text NULL
);

CREATE TABLE IF NOT EXISTS oauth_client_states (
    id TEXT NOT NULL,
    provider_type text NOT NULL,
    code_verifier text NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_clients (
    id TEXT NOT NULL,
    client_secret_hash text NULL,
    registration_type text NOT NULL,
    redirect_uris text NOT NULL,
    grant_types text NOT NULL,
    client_name text NULL,
    client_uri text NULL,
    logo_uri text NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT NULL,
    client_type text NOT NULL,
    token_endpoint_auth_method text NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_consents (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    scopes text NOT NULL,
    granted_at TEXT NOT NULL,
    revoked_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS one_time_tokens (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    token_type text NOT NULL,
    token_hash text NOT NULL,
    relates_to text NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    instance_id TEXT NULL,
    id bigint NOT NULL,
    token character varying NULL,
    user_id character varying NULL,
    revoked INTEGER NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    parent character varying NULL,
    session_id TEXT NULL
);

CREATE TABLE IF NOT EXISTS saml_providers (
    id TEXT NOT NULL,
    sso_provider_id TEXT NOT NULL,
    entity_id text NOT NULL,
    metadata_xml text NOT NULL,
    metadata_url text NULL,
    attribute_mapping TEXT NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    name_id_format text NULL
);

CREATE TABLE IF NOT EXISTS saml_relay_states (
    id TEXT NOT NULL,
    sso_provider_id TEXT NOT NULL,
    request_id text NOT NULL,
    for_email text NULL,
    redirect_to text NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    flow_state_id TEXT NULL
);

CREATE TABLE IF NOT EXISTS schema_migrations (
    version character varying NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    factor_id TEXT NULL,
    aal text NULL,
    not_after TEXT NULL,
    refreshed_at TEXT NULL,
    user_agent text NULL,
    ip inet NULL,
    tag text NULL,
    oauth_client_id TEXT NULL,
    refresh_token_hmac_key text NULL,
    refresh_token_counter bigint NULL,
    scopes text NULL
);

CREATE TABLE IF NOT EXISTS sso_domains (
    id TEXT NOT NULL,
    sso_provider_id TEXT NOT NULL,
    domain text NOT NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS sso_providers (
    id TEXT NOT NULL,
    resource_id text NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    disabled INTEGER NULL
);

CREATE TABLE IF NOT EXISTS users (
    instance_id TEXT NULL,
    id TEXT NOT NULL,
    aud character varying NULL,
    role character varying NULL,
    email character varying NULL,
    encrypted_password character varying NULL,
    email_confirmed_at TEXT NULL,
    invited_at TEXT NULL,
    confirmation_token character varying NULL,
    confirmation_sent_at TEXT NULL,
    recovery_token character varying NULL,
    recovery_sent_at TEXT NULL,
    email_change_token_new character varying NULL,
    email_change character varying NULL,
    email_change_sent_at TEXT NULL,
    last_sign_in_at TEXT NULL,
    raw_app_meta_data TEXT NULL,
    raw_user_meta_data TEXT NULL,
    is_super_admin INTEGER NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    phone text NULL,
    phone_confirmed_at TEXT NULL,
    phone_change text NULL,
    phone_change_token character varying NULL,
    phone_change_sent_at TEXT NULL,
    confirmed_at TEXT NULL,
    email_change_token_current character varying NULL,
    email_change_confirm_status smallint NULL,
    banned_until TEXT NULL,
    reauthentication_token character varying NULL,
    reauthentication_sent_at TEXT NULL,
    is_sso_user INTEGER NOT NULL,
    deleted_at TEXT NULL,
    is_anonymous INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS webauthn_challenges (
    id TEXT NOT NULL,
    user_id TEXT NULL,
    challenge_type text NOT NULL,
    session_data TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS webauthn_credentials (
    id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    credential_id bytea NOT NULL,
    public_key bytea NOT NULL,
    attestation_type text NOT NULL,
    aaguid TEXT NULL,
    sign_count bigint NOT NULL,
    transports TEXT NOT NULL,
    backup_eligible INTEGER NOT NULL,
    backed_up INTEGER NOT NULL,
    friendly_name text NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_used_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS announcements (
    id TEXT NOT NULL,
    title text NOT NULL,
    content text NULL,
    message text NULL,
    priority text NULL,
    date date NULL,
    author_id TEXT NULL,
    is_active INTEGER NULL,
    created_at TEXT NULL,
    scheduled_for TEXT NULL
);

CREATE TABLE IF NOT EXISTS applicants (
    id TEXT NOT NULL,
    job_id TEXT NULL,
    name text NULL,
    email text NULL,
    phone text NULL,
    resume_url text NULL,
    status text NULL,
    applied_date TEXT NULL
);

CREATE TABLE IF NOT EXISTS assets (
    id TEXT NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    serial_number text NULL,
    assigned_to text NULL,
    status text NULL,
    purchase_date date NULL
);

CREATE TABLE IF NOT EXISTS attendance_corrections (
    id TEXT NOT NULL,
    user_id text NULL,
    date date NULL,
    reason text NULL,
    status text NULL,
    created_at TEXT NULL,
    requested_check_in text NULL,
    requested_check_out text NULL,
    admin_remarks text NULL
);

CREATE TABLE IF NOT EXISTS attendance_sessions (
    id TEXT NOT NULL,
    user_id text NOT NULL,
    date date NOT NULL,
    check_in_time text NULL,
    check_out_time text NULL,
    check_in_location TEXT NULL,
    status text NULL,
    mood_rating integer NULL,
    created_at TEXT NULL,
    check_out_location TEXT NULL,
    total_hours numeric NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT NOT NULL,
    user_id text NULL,
    action text NULL,
    details TEXT NULL,
    timestamp TEXT NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS avatars (
    id TEXT NOT NULL,
    url text NULL,
    user_id text NULL
);

CREATE TABLE IF NOT EXISTS calendar_events (
    id TEXT NOT NULL,
    title text NOT NULL,
    description text NULL,
    start_time TEXT NULL,
    end_time TEXT NULL,
    date date NULL,
    type text NULL,
    user_id TEXT NULL
);

CREATE TABLE IF NOT EXISTS claims (
    id TEXT NOT NULL,
    employee_name text NULL,
    purpose text NULL,
    status text NULL,
    created_at TEXT NULL,
    user_id text NULL,
    date date NULL,
    description text NULL,
    approved_amount numeric NULL,
    is_cleared INTEGER NULL,
    admin_remarks text NULL,
    amount numeric NULL,
    manager text NULL
);

CREATE TABLE IF NOT EXISTS courses (
    id TEXT NOT NULL,
    title text NOT NULL,
    description text NULL,
    url text NULL,
    video_url text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS daily_moods (
    id TEXT NOT NULL,
    user_id text NULL,
    mood text NULL,
    rating integer NULL,
    note text NULL,
    date date NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS designations (
    id TEXT NOT NULL,
    name text NOT NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS documents (
    id TEXT NOT NULL,
    title text NOT NULL,
    name text NULL,
    url text NOT NULL,
    type text NULL,
    size text NULL,
    user_id TEXT NULL,
    uploaded_by text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS holidays (
    id TEXT NOT NULL,
    name text NULL,
    date date NULL,
    type text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS integrations (
    id TEXT NOT NULL,
    name text NOT NULL,
    status text NULL,
    last_sync text NULL
);

CREATE TABLE IF NOT EXISTS job_postings (
    id TEXT NOT NULL,
    title text NULL,
    department text NULL,
    location text NULL,
    type text NULL,
    description text NULL,
    requirements text NULL,
    status text NULL,
    posted_date TEXT NULL
);

CREATE TABLE IF NOT EXISTS leave_balances (
    user_id TEXT NOT NULL,
    sick_leave integer NULL,
    casual_leave integer NULL,
    earned_leave integer NULL,
    updated_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS leave_requests (
    id TEXT NOT NULL,
    user_id text NOT NULL,
    type text NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    reason text NULL,
    status text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS leaves (
    id TEXT NOT NULL,
    employee_name text NULL,
    type text NULL,
    start_date date NULL,
    end_date date NULL,
    status text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS messages (
    id TEXT NOT NULL,
    sender_id text NULL,
    receiver_id text NULL,
    content text NULL,
    is_read INTEGER NULL,
    created_at TEXT NULL,
    file_url text NULL,
    file_type text NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT NOT NULL,
    user_id text NULL,
    message text NULL,
    type text NULL,
    is_read INTEGER NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS onboarding_tasks (
    id TEXT NOT NULL,
    title text NULL,
    description text NULL,
    assigned_role text NULL,
    due_date date NULL,
    is_required INTEGER NULL,
    created_at TEXT NULL,
    employee_id text NULL,
    status text NULL
);

CREATE TABLE IF NOT EXISTS payroll_adjustments (
    id TEXT NOT NULL,
    user_id text NOT NULL,
    month text NOT NULL,
    bonus numeric NULL,
    deduction numeric NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS payslips (
    id TEXT NOT NULL,
    user_id text NULL,
    month text NULL,
    year text NULL,
    basic_salary numeric NULL,
    deductions numeric NULL,
    net_salary numeric NULL,
    status text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS performance_reviews (
    id TEXT NOT NULL,
    employee_id text NULL,
    reviewer_id text NULL,
    rating integer NULL,
    review_date date NULL,
    comments text NULL,
    goals text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS poll_votes (
    id TEXT NOT NULL,
    poll_id TEXT NULL,
    user_id text NULL,
    option_index integer NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS polls (
    id TEXT NOT NULL,
    question text NULL,
    options TEXT NULL,
    is_active INTEGER NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS profiles (
    id TEXT NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    role text NULL,
    company text NULL,
    avatar text NULL,
    approval_status text NULL,
    phone text NULL,
    salary numeric NULL,
    team text NULL,
    emergency_access_expires_at TEXT NULL,
    is_2fa_verified INTEGER NULL,
    face_descriptor TEXT NULL,
    office text NULL,
    shift_id TEXT NULL,
    created_at TEXT NULL,
    office_location text NULL,
    first_name text NULL,
    last_name text NULL,
    department text NULL,
    phone_number text NULL,
    avatar_url text NULL,
    manager text NULL,
    designation text NULL,
    employee_id_no text NULL,
    branch text NULL,
    gender text NULL,
    dob date NULL,
    blood_group text NULL,
    religion text NULL,
    father_name text NULL,
    mother_name text NULL,
    guardian_name text NULL,
    spouse_name text NULL,
    nominee_name text NULL,
    permanent_address text NULL,
    aadhaar_no text NULL,
    salary_held INTEGER NULL,
    salary_held_reason text NULL,
    bank_account_no text NULL,
    ifsc_code text NULL,
    pan_card_no text NULL,
    education_qualification text NULL,
    driving_license text NULL,
    hire_type text NULL,
    work_experience text NULL,
    joining_date text NULL,
    contact_address text NULL
);

CREATE TABLE IF NOT EXISTS roles (
    id TEXT NOT NULL,
    name text NOT NULL
);

CREATE TABLE IF NOT EXISTS shifts (
    id TEXT NOT NULL,
    name text NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS system_settings (
    key text NOT NULL,
    value TEXT NOT NULL,
    updated_at TEXT NULL,
    updated_by text NULL
);

CREATE TABLE IF NOT EXISTS tasks (
    id TEXT NOT NULL,
    title text NOT NULL,
    description text NULL,
    assigned_to text NULL,
    priority text NULL,
    status text NULL,
    due_date date NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS teams (
    id TEXT NOT NULL,
    name text NOT NULL
);

CREATE TABLE IF NOT EXISTS tickets (
    id TEXT NOT NULL,
    employee_id text NOT NULL,
    subject text NOT NULL,
    description text NULL,
    category text NULL,
    status text NULL,
    priority text NULL,
    assigned_to text NULL,
    created_at TEXT NULL,
    attachment_url text NULL
);

CREATE TABLE IF NOT EXISTS timesheets (
    id TEXT NOT NULL,
    user_id text NULL,
    date date NOT NULL,
    project_name text NOT NULL,
    hours numeric NOT NULL,
    description text NULL,
    created_at TEXT NULL,
    task text NULL
);

CREATE TABLE IF NOT EXISTS tokens (
    id bigint NOT NULL,
    name text NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tracker_alerts (
    id TEXT NOT NULL,
    session_id TEXT NULL,
    user_id TEXT NULL,
    description text NOT NULL,
    created_at TEXT NULL,
    resolved INTEGER NULL
);

CREATE TABLE IF NOT EXISTS tracker_location_logs (
    id TEXT NOT NULL,
    session_id TEXT NULL,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    accuracy double precision NULL,
    timestamp TEXT NOT NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS tracker_sessions (
    id TEXT NOT NULL,
    user_id TEXT NULL,
    start_time TEXT NULL,
    end_time TEXT NULL,
    status text NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS travel_claims (
    id TEXT NOT NULL,
    employee_name text NULL,
    amount text NULL,
    purpose text NULL,
    status text NULL
);

CREATE TABLE IF NOT EXISTS user_courses (
    id TEXT NOT NULL,
    user_id text NULL,
    course_id text NULL,
    status text NULL,
    progress integer NULL,
    enrolled_at TEXT NULL,
    completed_at TEXT NULL,
    updated_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS visitors (
    id TEXT NOT NULL,
    name text NULL,
    photo_url text NULL,
    purpose text NULL,
    host_id text NULL,
    check_in TEXT NULL,
    check_out TEXT NULL
);

CREATE TABLE IF NOT EXISTS work_locations (
    id TEXT NOT NULL,
    name text NOT NULL,
    lat numeric NULL,
    lng numeric NULL,
    geofence_radius numeric NULL
);

CREATE TABLE IF NOT EXISTS workflow_steps (
    id TEXT NOT NULL,
    workflow_id TEXT NULL,
    step_name text NULL,
    order_index integer NULL,
    action_type text NULL,
    created_at TEXT NULL,
    title text NULL,
    description text NULL,
    assigned_role text NULL,
    step_order integer NULL
);

CREATE TABLE IF NOT EXISTS workflows (
    id TEXT NOT NULL,
    title text NOT NULL,
    name text NULL,
    description text NULL,
    trigger_type text NULL,
    steps TEXT NULL,
    is_active INTEGER NULL,
    created_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS messages (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_18 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_19 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_20 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_21 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_22 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_23 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS messages_2026_05_24 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload TEXT NULL,
    event text NULL,
    private INTEGER NULL,
    updated_at TEXT NOT NULL,
    inserted_at TEXT NOT NULL,
    id TEXT NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS schema_migrations (
    version bigint NOT NULL,
    inserted_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS subscription (
    id bigint NOT NULL,
    subscription_id TEXT NOT NULL,
    entity regclass NOT NULL,
    filters TEXT NOT NULL,
    claims TEXT NOT NULL,
    claims_role regrole NOT NULL,
    created_at TEXT NOT NULL,
    action_filter text NULL,
    selected_columns TEXT NULL
);

CREATE TABLE IF NOT EXISTS buckets (
    id text NOT NULL,
    name text NOT NULL,
    owner TEXT NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    public INTEGER NULL,
    avif_autodetection INTEGER NULL,
    file_size_limit bigint NULL,
    allowed_mime_types TEXT NULL,
    owner_id text NULL,
    type text NOT NULL
);

CREATE TABLE IF NOT EXISTS buckets_analytics (
    name text NOT NULL,
    type text NOT NULL,
    format text NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    id TEXT NOT NULL,
    deleted_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS buckets_vectors (
    id text NOT NULL,
    type text NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS migrations (
    id integer NOT NULL,
    name character varying NOT NULL,
    hash character varying NOT NULL,
    executed_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS objects (
    id TEXT NOT NULL,
    bucket_id text NULL,
    name text NULL,
    owner TEXT NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL,
    last_accessed_at TEXT NULL,
    metadata TEXT NULL,
    path_tokens TEXT NULL,
    version text NULL,
    owner_id text NULL,
    user_metadata TEXT NULL
);

CREATE TABLE IF NOT EXISTS s3_multipart_uploads (
    id text NOT NULL,
    in_progress_size bigint NOT NULL,
    upload_signature text NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL,
    version text NOT NULL,
    owner_id text NULL,
    created_at TEXT NOT NULL,
    user_metadata TEXT NULL,
    metadata TEXT NULL
);

CREATE TABLE IF NOT EXISTS s3_multipart_uploads_parts (
    id TEXT NOT NULL,
    upload_id text NOT NULL,
    size bigint NOT NULL,
    part_number integer NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL,
    etag text NOT NULL,
    owner_id text NULL,
    version text NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vector_indexes (
    id text NOT NULL,
    name text NOT NULL,
    bucket_id text NOT NULL,
    data_type text NOT NULL,
    dimension integer NOT NULL,
    distance_metric text NOT NULL,
    metadata_configuration TEXT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS decrypted_secrets (
    id TEXT NULL,
    name text NULL,
    description text NULL,
    secret text NULL,
    decrypted_secret text NULL,
    key_id TEXT NULL,
    nonce bytea NULL,
    created_at TEXT NULL,
    updated_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS secrets (
    id TEXT NOT NULL,
    name text NULL,
    description text NOT NULL,
    secret text NOT NULL,
    key_id TEXT NULL,
    nonce bytea NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);C R E A T E   T A B L E   I F   N O T   E X I S T S   a i _ c h a t s   ( i d   T E X T   N O T   N U L L ,   u s e r _ i d   T E X T ,   t i t l e   T E X T ,   m e s s a g e s   T E X T ,   d a t e   T E X T ) ;  
 