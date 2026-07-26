CREATE TABLE IF NOT EXISTS auth.audit_log_entries (
    instance_id uuid NULL,
    id uuid NOT NULL,
    payload json NULL,
    created_at timestamp with time zone NULL,
    ip_address character varying NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.custom_oauth_providers (
    id uuid NOT NULL,
    provider_type text NOT NULL,
    identifier text NOT NULL,
    name text NOT NULL,
    client_id text NOT NULL,
    client_secret text NOT NULL,
    acceptable_client_ids text[] NOT NULL,
    scopes text[] NOT NULL,
    pkce_enabled boolean NOT NULL,
    attribute_mapping jsonb NOT NULL,
    authorization_params jsonb NOT NULL,
    enabled boolean NOT NULL,
    email_optional boolean NOT NULL,
    issuer text NULL,
    discovery_url text NULL,
    skip_nonce_check boolean NOT NULL,
    cached_discovery jsonb NULL,
    discovery_cached_at timestamp with time zone NULL,
    authorization_url text NULL,
    token_url text NULL,
    userinfo_url text NULL,
    jwks_uri text NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.flow_state (
    id uuid NOT NULL,
    user_id uuid NULL,
    auth_code text NULL,
    code_challenge_method text NULL,
    code_challenge text NULL,
    provider_type text NOT NULL,
    provider_access_token text NULL,
    provider_refresh_token text NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    authentication_method text NOT NULL,
    auth_code_issued_at timestamp with time zone NULL,
    invite_token text NULL,
    referrer text NULL,
    oauth_client_state_id uuid NULL,
    linking_target_id uuid NULL,
    email_optional boolean NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.identities (
    provider_id text NOT NULL,
    user_id uuid NOT NULL,
    identity_data jsonb NOT NULL,
    provider text NOT NULL,
    last_sign_in_at timestamp with time zone NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    email text NULL,
    id uuid NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.instances (
    id uuid NOT NULL,
    uuid uuid NULL,
    raw_base_config text NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS auth.mfa_amr_claims (
    session_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    authentication_method text NOT NULL,
    id uuid NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.mfa_challenges (
    id uuid NOT NULL,
    factor_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    verified_at timestamp with time zone NULL,
    ip_address inet NOT NULL,
    otp_code text NULL,
    web_authn_session_data jsonb NULL
);

CREATE TABLE IF NOT EXISTS auth.mfa_factors (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    friendly_name text NULL,
    factor_type text NOT NULL,
    status text NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    secret text NULL,
    phone text NULL,
    last_challenged_at timestamp with time zone NULL,
    web_authn_credential jsonb NULL,
    web_authn_aaguid uuid NULL,
    last_webauthn_challenge_data jsonb NULL
);

CREATE TABLE IF NOT EXISTS auth.oauth_authorizations (
    id uuid NOT NULL,
    authorization_id text NOT NULL,
    client_id uuid NOT NULL,
    user_id uuid NULL,
    redirect_uri text NOT NULL,
    scope text NOT NULL,
    state text NULL,
    resource text NULL,
    code_challenge text NULL,
    code_challenge_method text NULL,
    response_type text NOT NULL,
    status text NOT NULL,
    authorization_code text NULL,
    created_at timestamp with time zone NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    approved_at timestamp with time zone NULL,
    nonce text NULL
);

CREATE TABLE IF NOT EXISTS auth.oauth_client_states (
    id uuid NOT NULL,
    provider_type text NOT NULL,
    code_verifier text NULL,
    created_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.oauth_clients (
    id uuid NOT NULL,
    client_secret_hash text NULL,
    registration_type text NOT NULL,
    redirect_uris text NOT NULL,
    grant_types text NOT NULL,
    client_name text NULL,
    client_uri text NULL,
    logo_uri text NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone NULL,
    client_type text NOT NULL,
    token_endpoint_auth_method text NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.oauth_consents (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    client_id uuid NOT NULL,
    scopes text NOT NULL,
    granted_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS auth.one_time_tokens (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    token_type text NOT NULL,
    token_hash text NOT NULL,
    relates_to text NOT NULL,
    created_at timestamp without time zone NOT NULL,
    updated_at timestamp without time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.refresh_tokens (
    instance_id uuid NULL,
    id bigint NOT NULL,
    token character varying NULL,
    user_id character varying NULL,
    revoked boolean NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    parent character varying NULL,
    session_id uuid NULL
);

CREATE TABLE IF NOT EXISTS auth.saml_providers (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    entity_id text NOT NULL,
    metadata_xml text NOT NULL,
    metadata_url text NULL,
    attribute_mapping jsonb NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    name_id_format text NULL
);

CREATE TABLE IF NOT EXISTS auth.saml_relay_states (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    request_id text NOT NULL,
    for_email text NULL,
    redirect_to text NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    flow_state_id uuid NULL
);

CREATE TABLE IF NOT EXISTS auth.schema_migrations (
    version character varying NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.sessions (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    factor_id uuid NULL,
    aal text NULL,
    not_after timestamp with time zone NULL,
    refreshed_at timestamp without time zone NULL,
    user_agent text NULL,
    ip inet NULL,
    tag text NULL,
    oauth_client_id uuid NULL,
    refresh_token_hmac_key text NULL,
    refresh_token_counter bigint NULL,
    scopes text NULL
);

CREATE TABLE IF NOT EXISTS auth.sso_domains (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    domain text NOT NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS auth.sso_providers (
    id uuid NOT NULL,
    resource_id text NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    disabled boolean NULL
);

CREATE TABLE IF NOT EXISTS auth.users (
    instance_id uuid NULL,
    id uuid NOT NULL,
    aud character varying NULL,
    role character varying NULL,
    email character varying NULL,
    encrypted_password character varying NULL,
    email_confirmed_at timestamp with time zone NULL,
    invited_at timestamp with time zone NULL,
    confirmation_token character varying NULL,
    confirmation_sent_at timestamp with time zone NULL,
    recovery_token character varying NULL,
    recovery_sent_at timestamp with time zone NULL,
    email_change_token_new character varying NULL,
    email_change character varying NULL,
    email_change_sent_at timestamp with time zone NULL,
    last_sign_in_at timestamp with time zone NULL,
    raw_app_meta_data jsonb NULL,
    raw_user_meta_data jsonb NULL,
    is_super_admin boolean NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    phone text NULL,
    phone_confirmed_at timestamp with time zone NULL,
    phone_change text NULL,
    phone_change_token character varying NULL,
    phone_change_sent_at timestamp with time zone NULL,
    confirmed_at timestamp with time zone NULL,
    email_change_token_current character varying NULL,
    email_change_confirm_status smallint NULL,
    banned_until timestamp with time zone NULL,
    reauthentication_token character varying NULL,
    reauthentication_sent_at timestamp with time zone NULL,
    is_sso_user boolean NOT NULL,
    deleted_at timestamp with time zone NULL,
    is_anonymous boolean NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.webauthn_challenges (
    id uuid NOT NULL,
    user_id uuid NULL,
    challenge_type text NOT NULL,
    session_data jsonb NOT NULL,
    created_at timestamp with time zone NOT NULL,
    expires_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS auth.webauthn_credentials (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    credential_id bytea NOT NULL,
    public_key bytea NOT NULL,
    attestation_type text NOT NULL,
    aaguid uuid NULL,
    sign_count bigint NOT NULL,
    transports jsonb NOT NULL,
    backup_eligible boolean NOT NULL,
    backed_up boolean NOT NULL,
    friendly_name text NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    last_used_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.announcements (
    id uuid NOT NULL,
    title text NOT NULL,
    content text NULL,
    message text NULL,
    priority text NULL,
    date date NULL,
    author_id uuid NULL,
    is_active boolean NULL,
    created_at timestamp with time zone NULL,
    scheduled_for timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.applicants (
    id uuid NOT NULL,
    job_id uuid NULL,
    name text NULL,
    email text NULL,
    phone text NULL,
    resume_url text NULL,
    status text NULL,
    applied_date timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.assets (
    id uuid NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    serial_number text NULL,
    assigned_to text NULL,
    status text NULL,
    purchase_date date NULL
);

CREATE TABLE IF NOT EXISTS public.attendance_corrections (
    id uuid NOT NULL,
    user_id text NULL,
    date date NULL,
    reason text NULL,
    status text NULL,
    created_at timestamp with time zone NULL,
    requested_check_in text NULL,
    requested_check_out text NULL,
    admin_remarks text NULL
);

CREATE TABLE IF NOT EXISTS public.attendance_sessions (
    id uuid NOT NULL,
    user_id text NOT NULL,
    date date NOT NULL,
    check_in_time text NULL,
    check_out_time text NULL,
    check_in_location jsonb NULL,
    status text NULL,
    mood_rating integer NULL,
    created_at timestamp with time zone NULL,
    check_out_location jsonb NULL,
    total_hours numeric NULL
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id uuid NOT NULL,
    user_id text NULL,
    action text NULL,
    details jsonb NULL,
    timestamp timestamp with time zone NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.avatars (
    id uuid NOT NULL,
    url text NULL,
    user_id text NULL
);

CREATE TABLE IF NOT EXISTS public.calendar_events (
    id uuid NOT NULL,
    title text NOT NULL,
    description text NULL,
    start_time timestamp with time zone NULL,
    end_time timestamp with time zone NULL,
    date date NULL,
    type text NULL,
    user_id uuid NULL
);

CREATE TABLE IF NOT EXISTS public.claims (
    id uuid NOT NULL,
    employee_name text NULL,
    purpose text NULL,
    status text NULL,
    created_at timestamp with time zone NULL,
    user_id text NULL,
    date date NULL,
    description text NULL,
    approved_amount numeric NULL,
    is_cleared boolean NULL,
    admin_remarks text NULL,
    amount numeric NULL
);

CREATE TABLE IF NOT EXISTS public.courses (
    id uuid NOT NULL,
    title text NOT NULL,
    description text NULL,
    url text NULL,
    video_url text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.daily_moods (
    id uuid NOT NULL,
    user_id text NULL,
    mood text NULL,
    rating integer NULL,
    note text NULL,
    date date NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.designations (
    id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.documents (
    id uuid NOT NULL,
    title text NOT NULL,
    name text NULL,
    url text NOT NULL,
    type text NULL,
    size text NULL,
    user_id uuid NULL,
    uploaded_by text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.holidays (
    id uuid NOT NULL,
    name text NULL,
    date date NULL,
    type text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.integrations (
    id uuid NOT NULL,
    name text NOT NULL,
    status text NULL,
    last_sync text NULL
);

CREATE TABLE IF NOT EXISTS public.job_postings (
    id uuid NOT NULL,
    title text NULL,
    department text NULL,
    location text NULL,
    type text NULL,
    description text NULL,
    requirements text NULL,
    status text NULL,
    posted_date timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.leave_balances (
    user_id uuid NOT NULL,
    sick_leave integer NULL,
    casual_leave integer NULL,
    earned_leave integer NULL,
    updated_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.leave_requests (
    id uuid NOT NULL,
    user_id text NOT NULL,
    type text NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    reason text NULL,
    status text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.leaves (
    id uuid NOT NULL,
    employee_name text NULL,
    type text NULL,
    start_date date NULL,
    end_date date NULL,
    status text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.messages (
    id uuid NOT NULL,
    sender_id text NULL,
    receiver_id text NULL,
    content text NULL,
    is_read boolean NULL,
    created_at timestamp with time zone NULL,
    file_url text NULL,
    file_type text NULL
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id uuid NOT NULL,
    user_id text NULL,
    message text NULL,
    type text NULL,
    is_read boolean NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.onboarding_tasks (
    id uuid NOT NULL,
    title text NULL,
    description text NULL,
    assigned_role text NULL,
    due_date date NULL,
    is_required boolean NULL,
    created_at timestamp with time zone NULL,
    employee_id text NULL,
    status text NULL
);

CREATE TABLE IF NOT EXISTS public.payroll_adjustments (
    id uuid NOT NULL,
    user_id text NOT NULL,
    month text NOT NULL,
    bonus numeric NULL,
    deduction numeric NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.payslips (
    id uuid NOT NULL,
    user_id text NULL,
    month text NULL,
    year text NULL,
    basic_salary numeric NULL,
    deductions numeric NULL,
    net_salary numeric NULL,
    status text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.performance_reviews (
    id uuid NOT NULL,
    employee_id text NULL,
    reviewer_id text NULL,
    rating integer NULL,
    review_date date NULL,
    comments text NULL,
    goals text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.poll_votes (
    id uuid NOT NULL,
    poll_id uuid NULL,
    user_id text NULL,
    option_index integer NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.polls (
    id uuid NOT NULL,
    question text NULL,
    options jsonb NULL,
    is_active boolean NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    role text NULL,
    company text NULL,
    avatar text NULL,
    approval_status text NULL,
    phone text NULL,
    salary numeric NULL,
    team text NULL,
    emergency_access_expires_at timestamp with time zone NULL,
    is_2fa_verified boolean NULL,
    face_descriptor jsonb NULL,
    office text NULL,
    shift_id uuid NULL,
    created_at timestamp with time zone NULL,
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
    salary_held boolean NULL,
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

CREATE TABLE IF NOT EXISTS public.roles (
    id uuid NOT NULL,
    name text NOT NULL
);

CREATE TABLE IF NOT EXISTS public.shifts (
    id uuid NOT NULL,
    name text NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.system_settings (
    key text NOT NULL,
    value jsonb NOT NULL,
    updated_at timestamp with time zone NULL,
    updated_by text NULL
);

CREATE TABLE IF NOT EXISTS public.tasks (
    id uuid NOT NULL,
    title text NOT NULL,
    description text NULL,
    assigned_to text NULL,
    priority text NULL,
    status text NULL,
    due_date date NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.teams (
    id uuid NOT NULL,
    name text NOT NULL
);

CREATE TABLE IF NOT EXISTS public.tickets (
    id uuid NOT NULL,
    employee_id text NOT NULL,
    subject text NOT NULL,
    description text NULL,
    category text NULL,
    status text NULL,
    priority text NULL,
    assigned_to text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.timesheets (
    id uuid NOT NULL,
    user_id text NULL,
    date date NOT NULL,
    project_name text NOT NULL,
    hours numeric NOT NULL,
    description text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.tokens (
    id bigint NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS public.tracker_alerts (
    id uuid NOT NULL,
    session_id uuid NULL,
    user_id uuid NULL,
    description text NOT NULL,
    created_at timestamp with time zone NULL,
    resolved boolean NULL
);

CREATE TABLE IF NOT EXISTS public.tracker_location_logs (
    id uuid NOT NULL,
    session_id uuid NULL,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    accuracy double precision NULL,
    timestamp timestamp with time zone NOT NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.tracker_sessions (
    id uuid NOT NULL,
    user_id uuid NULL,
    start_time timestamp with time zone NULL,
    end_time timestamp with time zone NULL,
    status text NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.travel_claims (
    id uuid NOT NULL,
    employee_name text NULL,
    amount text NULL,
    purpose text NULL,
    status text NULL
);

CREATE TABLE IF NOT EXISTS public.user_courses (
    id uuid NOT NULL,
    user_id text NULL,
    course_id text NULL,
    status text NULL,
    progress integer NULL,
    enrolled_at timestamp with time zone NULL,
    completed_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.visitors (
    id uuid NOT NULL,
    name text NULL,
    photo_url text NULL,
    purpose text NULL,
    host_id text NULL,
    check_in timestamp with time zone NULL,
    check_out timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS public.work_locations (
    id uuid NOT NULL,
    name text NOT NULL,
    lat numeric NULL,
    lng numeric NULL,
    geofence_radius numeric NULL
);

CREATE TABLE IF NOT EXISTS public.workflow_steps (
    id uuid NOT NULL,
    workflow_id uuid NULL,
    step_name text NULL,
    order_index integer NULL,
    action_type text NULL,
    created_at timestamp with time zone NULL,
    title text NULL,
    description text NULL,
    assigned_role text NULL,
    step_order integer NULL
);

CREATE TABLE IF NOT EXISTS public.workflows (
    id uuid NOT NULL,
    title text NOT NULL,
    name text NULL,
    description text NULL,
    trigger_type text NULL,
    steps jsonb NULL,
    is_active boolean NULL,
    created_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_18 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_19 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_20 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_21 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_22 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_23 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.messages_2026_05_24 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb NULL,
    event text NULL,
    private boolean NULL,
    updated_at timestamp without time zone NOT NULL,
    inserted_at timestamp without time zone NOT NULL,
    id uuid NOT NULL,
    binary_payload bytea NULL
);

CREATE TABLE IF NOT EXISTS realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp without time zone NULL
);

CREATE TABLE IF NOT EXISTS realtime.subscription (
    id bigint NOT NULL,
    subscription_id uuid NOT NULL,
    entity regclass NOT NULL,
    filters text[] NOT NULL,
    claims jsonb NOT NULL,
    claims_role regrole NOT NULL,
    created_at timestamp without time zone NOT NULL,
    action_filter text NULL,
    selected_columns text[] NULL
);

CREATE TABLE IF NOT EXISTS storage.buckets (
    id text NOT NULL,
    name text NOT NULL,
    owner uuid NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    public boolean NULL,
    avif_autodetection boolean NULL,
    file_size_limit bigint NULL,
    allowed_mime_types text[] NULL,
    owner_id text NULL,
    type text NOT NULL
);

CREATE TABLE IF NOT EXISTS storage.buckets_analytics (
    name text NOT NULL,
    type text NOT NULL,
    format text NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    id uuid NOT NULL,
    deleted_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS storage.buckets_vectors (
    id text NOT NULL,
    type text NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS storage.migrations (
    id integer NOT NULL,
    name character varying NOT NULL,
    hash character varying NOT NULL,
    executed_at timestamp without time zone NULL
);

CREATE TABLE IF NOT EXISTS storage.objects (
    id uuid NOT NULL,
    bucket_id text NULL,
    name text NULL,
    owner uuid NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL,
    last_accessed_at timestamp with time zone NULL,
    metadata jsonb NULL,
    path_tokens text[] NULL,
    version text NULL,
    owner_id text NULL,
    user_metadata jsonb NULL
);

CREATE TABLE IF NOT EXISTS storage.s3_multipart_uploads (
    id text NOT NULL,
    in_progress_size bigint NOT NULL,
    upload_signature text NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL,
    version text NOT NULL,
    owner_id text NULL,
    created_at timestamp with time zone NOT NULL,
    user_metadata jsonb NULL,
    metadata jsonb NULL
);

CREATE TABLE IF NOT EXISTS storage.s3_multipart_uploads_parts (
    id uuid NOT NULL,
    upload_id text NOT NULL,
    size bigint NOT NULL,
    part_number integer NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL,
    etag text NOT NULL,
    owner_id text NULL,
    version text NOT NULL,
    created_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS storage.vector_indexes (
    id text NOT NULL,
    name text NOT NULL,
    bucket_id text NOT NULL,
    data_type text NOT NULL,
    dimension integer NOT NULL,
    distance_metric text NOT NULL,
    metadata_configuration jsonb NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS vault.decrypted_secrets (
    id uuid NULL,
    name text NULL,
    description text NULL,
    secret text NULL,
    decrypted_secret text NULL,
    key_id uuid NULL,
    nonce bytea NULL,
    created_at timestamp with time zone NULL,
    updated_at timestamp with time zone NULL
);

CREATE TABLE IF NOT EXISTS vault.secrets (
    id uuid NOT NULL,
    name text NULL,
    description text NOT NULL,
    secret text NOT NULL,
    key_id uuid NULL,
    nonce bytea NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);