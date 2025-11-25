package com.example.backend.controllers;

import com.example.backend.entities.Address;
import com.example.backend.entities.Client;
import com.example.backend.entities.Contact;
import com.example.backend.servicers.ClientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/clients")
public class ClientController {

    @Autowired
    private ClientService clientService;

    @GetMapping
    public List<Client> getAllClients() {
        return clientService.getAllClients();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Client> getClientById(@PathVariable Long id) {
        return ResponseEntity.ok(clientService.getClientById(id));
    }

    @PostMapping
    public ResponseEntity<Client> createClient(@RequestBody Client client) {
        return ResponseEntity.ok(clientService.createClient(client));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Client> updateClient(@PathVariable Long id, @RequestBody Client client) {
        return ResponseEntity.ok(clientService.updateClient(id, client));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClient(@PathVariable Long id) {
        clientService.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{clientId}/addresses")
    public ResponseEntity<Address> addAddress(@PathVariable Long clientId, @RequestBody Address address) {
        return ResponseEntity.ok(clientService.addAddress(clientId, address));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long addressId) {
        clientService.deleteAddress(addressId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{clientId}/contacts")
    public ResponseEntity<Contact> addContact(@PathVariable Long clientId, @RequestBody Contact contact) {
        return ResponseEntity.ok(clientService.addContact(clientId, contact));
    }

    @DeleteMapping("/contacts/{contactId}")
    public ResponseEntity<Void> deleteContact(@PathVariable Long contactId) {
        clientService.deleteContact(contactId);
        return ResponseEntity.noContent().build();
    }


}