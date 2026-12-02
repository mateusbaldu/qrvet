package ipiranga.fatec.qrvet.controllers;

import ipiranga.fatec.qrvet.dtos.response.InternacaoPublicResponse;
import ipiranga.fatec.qrvet.dtos.request.PaginationRequest;
import jakarta.validation.Valid;
import ipiranga.fatec.qrvet.services.InternacaoService;
import ipiranga.fatec.qrvet.services.PacienteFotoService;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/public/internacoes/qr")
public class PublicInternacaoController {
    private final InternacaoService service;
    private final PacienteFotoService photos;

    public PublicInternacaoController(InternacaoService service, PacienteFotoService photos) {
        this.service = service;
        this.photos = photos;
    }

    @GetMapping("/{uuidToken}")
    public InternacaoPublicResponse findByToken(@PathVariable UUID uuidToken, @Valid @ModelAttribute PaginationRequest pagination) {
        return service.publicDetails(uuidToken, pagination);
    }

    @GetMapping(value = "/{uuidToken}/foto", produces = "image/jpeg")
    public ResponseEntity<byte[]> photo(@PathVariable UUID uuidToken) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(photos.readByTutorToken(uuidToken));
    }
}
