exports.up = (pgm) => {
  pgm.createTable('analyses', {
    id:  { type: 'integer', primaryKey: true, sequenceGenerated: { precedence: 'BY DEFAULT' } },
    score: { type: 'integer', notNull: true },
    breakdown: { type: 'jsonb', notNull: true },
    suggestions: { type: 'text[]' },
    created_at: { type: 'timestamptz(3)', notNull: true, default: pgm.func('now()') },
    resume_id: { type: 'integer', notNull: true, references: 'resumes', onDelete: 'CASCADE' },
    job_posting_id: { type: 'integer', references: 'job_postings', onDelete: 'SET NULL' },
  });

  pgm.addConstraint('analyses', 'analyses_resume_id_job_posting_id_key', {
    unique: ['resume_id', 'job_posting_id'],
  });

  pgm.createIndex('analyses', 'resume_id');
  pgm.createIndex('analyses', 'job_posting_id');
};

exports.down = (pgm) => {
  pgm.dropTable('analyses');
};
