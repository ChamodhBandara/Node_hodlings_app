package com.example.backend.servicers;

import com.example.backend.entities.Address;
import com.example.backend.entities.Client;
import com.example.backend.entities.Contact;
import com.example.backend.repositories.AddressRepository;
import com.example.backend.repositories.ClientRepository;
import com.example.backend.repositories.ContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClientService {
    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private ContactRepository contactRepository;

    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    public Client getClientById(Long id) {
        return clientRepository.findById(id).orElseThrow(() -> new RuntimeException("Client not found"));
    }

    public Client createClient(Client client) {
        return clientRepository.save(client);
    }

    public Client updateClient(Long id, Client clientDetails) {
        Client client = getClientById(id);
        client.setClientCode(clientDetails.getClientCode());
        client.setCompanyName(clientDetails.getCompanyName());
        client.setStatus(clientDetails.getStatus());
        client.setClientResponsible(clientDetails.getClientResponsible());
        client.setComments(clientDetails.getComments());
        return clientRepository.save(client);
    }

    public void deleteClient(Long id) {
        clientRepository.deleteById(id);
    }

    public Address addAddress(Long clientId, Address address) {
        Client client = getClientById(clientId);
        address.setClient(client);
        return addressRepository.save(address);
    }

    public void deleteAddress(Long addressId) {
        addressRepository.deleteById(addressId);
    }

    public Contact addContact(Long clientId, Contact contact) {
        Client client = getClientById(clientId);
        contact.setClient(client);
        return contactRepository.save(contact);
    }

    public void deleteContact(Long contactId) {
        contactRepository.deleteById(contactId);
    }
}