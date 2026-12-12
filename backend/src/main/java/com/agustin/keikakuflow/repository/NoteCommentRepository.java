package com.agustin.keikakuflow.repository;

import com.agustin.keikakuflow.entity.NoteComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;

@Repository
public interface NoteCommentRepository extends JpaRepository<NoteComment, Long> {

    void deleteByNoteIdIn(Collection<Long> noteIds);
}
