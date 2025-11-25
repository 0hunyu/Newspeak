drop table if exists ipa_score;
create table ipa_score
(
    ipa_score_id        bigserial primary key,
    learning_history_id bigint,
    aa_score            double precision,
    ae_score            double precision,
    ah_score            double precision,
    ao_score            double precision,
    aw_score            double precision,
    ay_score            double precision,
    b_score             double precision,
    ch_score            double precision,
    d_score             double precision,
    dh_score            double precision,
    eh_score            double precision,
    er_score            double precision,
    ey_score            double precision,
    f_score             double precision,
    g_score             double precision,
    hh_score            double precision,
    ih_score            double precision,
    iy_score            double precision,
    jh_score            double precision,
    k_score             double precision,
    l_score             double precision,
    m_score             double precision,
    n_score             double precision,
    ng_score            double precision,
    ow_score            double precision,
    oy_score            double precision,
    p_score             double precision,
    r_score             double precision,
    s_score             double precision,
    sh_score            double precision,
    t_score             double precision,
    th_score            double precision,
    uh_score            double precision,
    uw_score            double precision,
    v_score             double precision,
    w_score             double precision,
    y_score             double precision,
    z_score             double precision,
    zh_score            double precision,
    created_at          timestamp(6) default now() not null,
    updated_at          timestamp(6) default now() not null
);

drop table if exists public.keyword;
create table public.keyword
(
    id         bigserial    primary key,
    embedding  vector(300)                not null,
    txt        varchar(255)               not null unique,
    txt_ko     varchar(255)               not null,
    ipa        varchar(255)               not null,
    created_at timestamp(6) default now() not null,
    updated_at timestamp(6) default now() not null
);

drop table if exists public.wordbook;
create table wordbook
(
    id         bigserial    primary key,
    keyword_id bigint       not null,
    user_id    bigint       not null,
    created_at timestamp(6) default now() not null,
    updated_at timestamp(6) default now() not null,

    constraint wordbook_user_keyword_unique unique (user_id, keyword_id)
);

drop table if exists public.learning_history;
create table public.learning_history
(
    learn_history_id          bigserial primary key,
    ipa_score_id              bigint unique,
    member_id                 bigint,
    category_similarity_score double precision,
    grammar_score             double precision,
    keyword_usage_score       double precision,
    pronunciation_score       double precision,
    keyword                   varchar(255),
    level                     varchar(255),
    news_category             varchar(255),
    reference_answer          varchar(255),
    response_text             varchar(255),
    words                     varchar(255),
    words_used                varchar(255),
    created_at                timestamp(6) default now() not null,
    updated_at                timestamp(6) default now() not null
);

drop table if exists public.word_evaluation;
create table public.word_evaluation
(
    id                  bigserial primary key,
    keyword_id          bigint,
    learning_history_id bigint,
    score               double precision,
    created_at          timestamp(6) default now() not null,
    updated_at          timestamp(6) default now() not null
);

drop table if exists public.word_stats;
create table word_stats
(
    id            bigserial        primary key,
    created_at    timestamp(6)     default now() not null,
    updated_at    timestamp(6)     default now() not null,
    attempt       integer          not null,
    average_score double precision not null,
    keyword_id    bigint           not null,
    user_id       bigint           not null,

    constraint wordstats_user_keyword_unique unique (user_id, keyword_id)
);

drop table if exists public.users;
create table public.users
(
    is_active         boolean      not null,
    rating            integer      not null,
    id                bigserial    primary key,
    nickname          varchar(50)  not null,
    email             varchar(100) not null unique,
    profile_image_url text,
    updated_at        timestamp(6) default now() not null,
    created_at        timestamp(6) default now() not null
);
